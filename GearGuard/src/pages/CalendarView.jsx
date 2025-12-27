import React, { useMemo, useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useData } from '../context/DataContext';
import NewRequestModal from '../components/forms/NewRequestModal';
import './Calendar.css';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

const CalendarView = () => {
    const { requests, addRequest } = useData();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState(null);

    const events = useMemo(() => {
        return requests.map(req => ({
            title: req.title,
            start: req.date ? new Date(req.date) : new Date(),
            end: req.date ? new Date(req.date) : new Date(),
            allDay: true,
            resource: req
        }));
    }, [requests]);

    const eventStyleGetter = (event) => {
        let backgroundColor = 'var(--info)';
        if (event.resource.type === 'Preventive') backgroundColor = 'var(--primary)'; // Distinct color
        else if (event.resource.priority === 'Critical') backgroundColor = 'var(--danger)';
        else if (event.resource.priority === 'High') backgroundColor = 'var(--warning)';
        else if (event.resource.status === 'Done') backgroundColor = 'var(--success)';

        const style = {
            backgroundColor,
            borderRadius: '4px',
            opacity: 0.8,
            color: 'white',
            border: '0px',
            display: 'block'
        };
        return { style };
    };

    const handleSelectSlot = ({ start }) => {
        setSelectedDate(start);
        setIsModalOpen(true);
    };

    const handleNewRequest = (data) => {
        addRequest(data);
    };

    return (
        <div className="page-container flex flex-col gap-6 h-[calc(100vh-100px)]">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Maintenance Schedule</h2>
                <button
                    onClick={() => { setSelectedDate(new Date()); setIsModalOpen(true); }}
                    className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors"
                >
                    + Schedule Maintenance
                </button>
            </div>

            <div className="card h-full p-0 overflow-hidden bg-bg-card text-text-primary" style={{ flex: 1 }}>
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%', padding: '20px' }}
                    eventPropGetter={eventStyleGetter}
                    views={['month', 'week', 'day']}
                    defaultView="month"
                    className="dark-calendar"
                    selectable
                    onSelectSlot={handleSelectSlot}
                />
            </div>

            <NewRequestModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleNewRequest}
                initialDate={selectedDate}
            />
        </div>
    );
};

export default CalendarView;
