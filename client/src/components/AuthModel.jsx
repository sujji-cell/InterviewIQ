import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import Auth from '../pages/Auth.jsx';

function AuthModel({ onClose }) {
    const {userData} = useSelector((state) => state.user);

    useEffect(() => {
        if (userData) {
            onClose();
        }
    }, [userData, onClose]); 

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    return createPortal(
        <div
            className="fixed inset-0 z-[1200] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Sign in to InterviewIQ"
                className="relative my-auto w-full max-w-md"
                onClick={(event) => event.stopPropagation()}
            >
                <Auth isModel={true} onClose={onClose} />
            </div>
        </div>,
        document.body
    );
}


export default AuthModel