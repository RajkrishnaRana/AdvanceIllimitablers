import React, {useRef} from 'react';
import {TouchableOpacity, Text} from 'react-native';
import Toast from 'react-native-toast-message';

interface Props {
    onActivate: () => void;
    children: React.ReactNode;
    activated: boolean;
}

export default function TenTapButton({onActivate, children, activated}: Props) {
    /* ---- Refs (never cause re-renders) ---- */
    const tapCountRef = useRef(0); // how many taps so far
    const resetTimerRef = useRef<any>(null); // id of the running 2-s reset timeout

    /* ---- Core logic ---- */
    const handlePress = () => {
        // 1) Always clear the previous reset timer
        if (resetTimerRef.current) clearTimeout(resetTimerRef.current);

        /* ------------ show toast on last 3 taps ------------ */
        const remaining = 20 - tapCountRef.current;
        if (remaining > 0 && remaining <= 3) {
            Toast.show({
                type: 'info',
                text1: `${remaining} more tap${remaining > 1 ? 's' : ''} to unlock`,
                visibilityTime: 1000, // keeps it snappy
            });
        }

        // 2) Increment the counter
        tapCountRef.current += 1;

        // 3) Check if we hit 20 taps
        if (tapCountRef.current === 20 && !activated) {
            tapCountRef.current = 0; // reset for next round
            onActivate(); // run the caller-supplied action
        } else if (tapCountRef.current === 3 && activated) {
            onActivate();
        } else {
            // 4) Otherwise schedule a reset after 1.5 s of inactivity
            resetTimerRef.current = setTimeout(() => {
                tapCountRef.current = 0;
            }, 1500);
        }
    };

    /* ---- Render ---- */
    return (
        <TouchableOpacity activeOpacity={1} onPress={handlePress}>
            {children}
        </TouchableOpacity>
    );
}
