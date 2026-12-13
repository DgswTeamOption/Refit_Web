import { useEffect, useState } from 'react';

// Pull updated attendance when someone returns after a teacher approves or records it.
export default function useCalendarRefresh() {
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const refresh = () => setRevision((previous) => previous + 1);
        window.addEventListener('focus', refresh);
        return () => window.removeEventListener('focus', refresh);
    }, []);

    return revision;
}
