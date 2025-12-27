from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
import os
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Database Configuration (Ideally from .env)
# For now, placeholders or defaults
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '', # User needs to set this
    'database': 'gearguard_db'
}

def get_db_connection():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        return conn
    except mysql.connector.Error as err:
        print(f"Error: {err}")
        return None

# --- Routes strictly enabling the Frontend Workflows ---

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "service": "GearGuard Backend"})

# 1. Equipment Module APIs
@app.route('/api/equipment', methods=['GET'])
def get_equipment():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor(dictionary=True)
    
    # Optional filtering
    status = request.args.get('status')
    
    query = "SELECT e.*, t.name as team_name, u.name as assigned_employee_name FROM equipment e LEFT JOIN maintenance_teams t ON e.default_team_id = t.id LEFT JOIN users u ON e.assigned_employee_id = u.id"
    if status:
        query += f" WHERE e.status = '{status}'"
        
    cursor.execute(query)
    items = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(items)

@app.route('/api/equipment/<int:id>/requests', methods=['GET'])
def get_equipment_requests(id):
    # Smart Button Logic: "Opens a list of all requests related only to that specific machine"
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor(dictionary=True)
    
    query = "SELECT * FROM maintenance_requests WHERE equipment_id = %s"
    cursor.execute(query, (id,))
    requests = cursor.fetchall()
    
    cursor.close()
    conn.close()
    return jsonify(requests)

# 2. Maintenance Requests APIs (The Core Transactional Module)
@app.route('/api/requests', methods=['GET', 'POST'])
def handle_requests():
    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor(dictionary=True)

    if request.method == 'GET':
        # Kanban Board Data: Group by Status or return all
        query = """
            SELECT r.*, e.name as equipment_name, u.name as assignee_name, u.avatar_url 
            FROM maintenance_requests r 
            JOIN equipment e ON r.equipment_id = e.id 
            LEFT JOIN users u ON r.assigned_technician_id = u.id
            ORDER BY r.created_at DESC
        """
        cursor.execute(query)
        requests = cursor.fetchall()
        cursor.close()
        conn.close()
        return jsonify(requests)

    if request.method == 'POST':
        # Flow 1 & 2: Create Request
        data = request.json
        try:
            # Auto-fetch logic check
            # If team not provided, fetch from equipment (usually done in frontend, but validated here)
            
            sql = """
                INSERT INTO maintenance_requests 
                (subject, equipment_id, team_id, request_type, priority, scheduled_date, description, created_by, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'New')
            """
            cursor.execute(sql, (
                data['subject'], 
                data['equipment_id'], 
                data.get('team_id'), 
                data['request_type'], 
                data.get('priority', 'Medium'),
                data.get('scheduled_date'), # Can be null for Corrective
                data.get('description'),
                data.get('user_id') # Current user
            ))
            conn.commit()
            new_id = cursor.lastrowid
            cursor.close()
            conn.close()
            return jsonify({"message": "Request created", "id": new_id}), 201
        except Exception as e:
            return jsonify({"error": str(e)}), 400

@app.route('/api/requests/<int:id>/status', methods=['PUT'])
def update_request_status(id):
    # Drag & Drop Logic
    data = request.json
    new_status = data.get('status')
    
    if new_status not in ['New', 'In Progress', 'Repaired', 'Scrap']:
        return jsonify({"error": "Invalid status"}), 400

    conn = get_db_connection()
    if not conn: return jsonify({"error": "Database error"}), 500
    cursor = conn.cursor()

    try:
        # Update Status
        cursor.execute("UPDATE maintenance_requests SET status = %s WHERE id = %s", (new_status, id))
        
        # Scrap Logic: "If request moves to Scrap, mark equipment as Scrapped"
        if new_status == 'Scrap':
            # Find equipment ID
            cursor.execute("SELECT equipment_id FROM maintenance_requests WHERE id = %s", (id,))
            result = cursor.fetchone()
            if result:
                equip_id = result[0]
                # Update Equipment Status
                cursor.execute("UPDATE equipment SET status = 'Scrapped' WHERE id = %s", (equip_id,))
        
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Status updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
