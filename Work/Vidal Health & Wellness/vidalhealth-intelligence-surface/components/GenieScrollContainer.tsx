import React, { useState, useEffect, useRef } from 'react';

interface GenieScrollContainerProps {
    children: React.ReactNode;
    step: number;
    onStepChange: (step: number) => void;
}

const GenieScrollContainer: React.FC<GenieScrollContainerProps> = ({ children, step, onStepChange }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isScrolling, setIsScrolling] = useState(false);

    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            // Prevent default scrolling behavior
            // But only if we are in the "app" mode, maybe? 
            // For now, let's aggressively control the scroll

            if (isScrolling) return;

            if (Math.abs(e.deltaY) > 20) {
                setIsScrolling(true);
                if (e.deltaY > 0) {
                    // Scroll Down -> Next Step
                    onStepChange(step + 1);
                } else {
                    // Scroll Up -> Prev Step
                    onStepChange(step - 1);
                }

                setTimeout(() => {
                    setIsScrolling(false);
                }, 1000); // Debounce time for scroll
            }
        };

        window.addEventListener('wheel', handleWheel);
        return () => window.removeEventListener('wheel', handleWheel);
    }, [step, onStepChange, isScrolling]);

    return (
        <div ref={containerRef} className="w-full h-full relative overflow-hidden">
            {children}
        </div>
    );
};

export default GenieScrollContainer;
