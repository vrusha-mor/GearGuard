import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useData } from '../context/DataContext';
import { Calendar, User, AlertCircle } from 'lucide-react';

const columnsFromBackend = {
    'New': { name: 'New', items: [] },
    'In Progress': { name: 'In Progress', items: [] },
    'Repaired': { name: 'Repaired', items: [] },
    'Scrap': { name: 'Scrap', items: [] }
};

const KanbanBoard = ({ requests }) => {
    const { updateRequestStatus } = useData();
    const [columns, setColumns] = useState(columnsFromBackend);

    // Group requests by status on load/change
    React.useEffect(() => {
        const newColumns = {
            'New': { name: 'New', items: [] },
            'In Progress': { name: 'In Progress', items: [] },
            'Repaired': { name: 'Repaired', items: [] },
            'Scrap': { name: 'Scrap', items: [] }
        };

        requests.forEach(req => {
            if (newColumns[req.status]) {
                newColumns[req.status].items.push(req);
            } else {
                // Fallback for unknown status
                newColumns['New'].items.push(req);
            }
        });
        setColumns(newColumns);
    }, [requests]);

    const onDragEnd = (result, columns, setColumns) => {
        if (!result.destination) return;
        const { source, destination } = result;

        // If dropped in different column
        if (source.droppableId !== destination.droppableId) {
            const sourceColumn = columns[source.droppableId];
            const destColumn = columns[destination.droppableId];
            const sourceItems = [...sourceColumn.items];
            const destItems = [...destColumn.items];
            const [removed] = sourceItems.splice(source.index, 1);

            // Optimistic UI update
            destItems.splice(destination.index, 0, removed);
            setColumns({
                ...columns,
                [source.droppableId]: { ...sourceColumn, items: sourceItems },
                [destination.droppableId]: { ...destColumn, items: destItems }
            });

            // Update Backend
            updateRequestStatus(removed.id, destination.droppableId);
        } else {
            // Reordering within same column (optional, but good for UX)
            const column = columns[source.droppableId];
            const copiedItems = [...column.items];
            const [removed] = copiedItems.splice(source.index, 1);
            copiedItems.splice(destination.index, 0, removed);
            setColumns({
                ...columns,
                [source.droppableId]: { ...column, items: copiedItems }
            });
        }
    };

    const isOverdue = (dateString) => {
        if (!dateString) return false;
        return new Date(dateString) < new Date();
    };

    return (
        <div className="h-full overflow-x-auto pb-4">
            <DragDropContext onDragEnd={result => onDragEnd(result, columns, setColumns)}>
                <div className="flex gap-6 h-full min-w-[1000px]">
                    {Object.entries(columns).map(([columnId, column]) => {
                        return (
                            <div className="flex flex-col w-1/4 bg-bg-subtle/50 rounded-xl border border-border h-full shadow-lg" key={columnId}>
                                <div className={`p-4 border-b border-border flex justify-between items-center bg-bg-card rounded-t-xl border-t-4 ${column.name === 'New' ? 'border-t-info' :
                                    column.name === 'In Progress' ? 'border-t-warning' :
                                        column.name === 'Repaired' ? 'border-t-success' : 'border-t-danger'
                                    }`}>
                                    <h2 className="font-bold text-text-primary tracking-wide text-sm uppercase">{column.name}</h2>
                                    <span className="bg-bg-app text-xs font-bold px-2.5 py-1 rounded-md text-text-secondary shadow-inner">{column.items.length}</span>
                                </div>
                                <Droppable droppableId={columnId}>
                                    {(provided, snapshot) => (
                                        <div
                                            {...provided.droppableProps}
                                            ref={provided.innerRef}
                                            className={`flex-1 p-3 flex flex-col gap-3 overflow-y-auto ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                                        >
                                            {column.items.map((item, index) => {
                                                const overdue = isOverdue(item.dueDate) && item.status !== 'Repaired' && item.status !== 'Scrap';

                                                return (
                                                    <Draggable key={item.id} draggableId={item.id} index={index}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                                className={`bg-bg-card p-4 rounded-lg shadow-sm border border-border group hover:border-primary/50 transition-colors ${snapshot.isDragging ? 'shadow-xl ring-2 ring-primary rotate-2' : ''}`}
                                                                style={{ ...provided.draggableProps.style }}
                                                            >
                                                                {/* Status Strip if Overdue */}
                                                                {overdue && (
                                                                    <div className="bg-danger/20 text-danger text-[10px] uppercase font-bold px-2 py-1 rounded mb-2 w-fit flex items-center gap-1">
                                                                        <AlertCircle size={10} /> Overdue
                                                                    </div>
                                                                )}

                                                                <div className="flex justify-between items-start mb-2">
                                                                    <h3 className="font-medium text-text-primary text-sm">{item.title}</h3>
                                                                    <div className={`w-2 h-2 rounded-full ${item.priority === 'Critical' ? 'bg-danger' : item.priority === 'High' ? 'bg-warning' : 'bg-success'}`}></div>
                                                                </div>

                                                                <p className="text-xs text-text-secondary mb-3">{item.equipment}</p>

                                                                <div className="flex justify-between items-center mt-3 pt-3 border-t border-border/50">
                                                                    <div className="flex items-center gap-2">
                                                                        {item.avatar ? (
                                                                            <img src={item.avatar} alt="Tech" className="w-6 h-6 rounded-full border border-border" />
                                                                        ) : (
                                                                            <div className="w-6 h-6 rounded-full bg-bg-hover flex items-center justify-center text-text-secondary">
                                                                                <User size={12} />
                                                                            </div>
                                                                        )}
                                                                        <span className="text-xs text-text-muted">{item.assignee || 'Unassigned'}</span>
                                                                    </div>
                                                                    {item.dueDate && (
                                                                        <div className={`text-xs flex items-center gap-1 ${overdue ? 'text-danger' : 'text-text-muted'}`}>
                                                                            <Calendar size={12} />
                                                                            {new Date(item.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                );
                                            })}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        );
                    })}
                </div>
            </DragDropContext>
        </div>
    );
};

export default KanbanBoard;
