import {useQueries, useQuery} from '@tanstack/react-query';
import {useAuthStore} from '../store/authStore';
import {postData} from '../utils/apiHelper';
import {useMemo, useState} from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);

const isTodayFromString = (dateStr: string): boolean => {
    const cleaned = dateStr.replace(/(st|nd|rd|th)/, '');
    const parsed = dayjs(cleaned, 'ddd, MMM D YYYY');
    return parsed.isSame(dayjs(), 'day');
};

export const useDashboard = () => {
    const {logout, token, deviceId} = useAuthStore();

    const [isToday, setIsToday] = useState(false);

    const fetchAttendance = async (date: Date, token: string, deviceId: string) => {
        const startDate = new Date(date);
        startDate.setDate(1);

        const endDate = new Date(date);
        endDate.setMonth(endDate.getMonth() + 1);
        endDate.setDate(0);

        const payload = {
            token,
            deviceId,
            env: 'Development',
            dateFrom: startDate.getTime(),
            dateTo: endDate.getTime(),
        };

        const url = 'https://illimitable.in/app/mobile/my-attendance.json';
        const res = await postData(url, payload, logout);
        console.log('res', res);
        return res.docs ?? [];
    };

    async function fetchData() {
        try {
            const initialPostData = {
                token: token,
                deviceId: deviceId,
            };
            console.log(initialPostData);

            const url = 'https://illimitable.in/app/mobile/events-plus.json';
            const res = await postData(url, initialPostData, logout);
            console.log(res.doc);
            return res;
        } catch (error) {
            console.log(error);
        }
    }

    const [{isLoading: eventLoading, error, data}, {data: attendanceData = [], isLoading}] = useQueries({
        queries: [
            {
                queryKey: ['announceMents'],
                queryFn: fetchData,
            },
            {
                queryKey: ['my-attendance-today'],
                queryFn: () => fetchAttendance(new Date(), token!, deviceId!),
                enabled: Boolean(token && deviceId),
                staleTime: 0,
            },
        ],
    });

    // FORMATTING ATTENDANCE DATA ----------------------------->
    const attendanceSummary = useMemo(() => {
        let totalLeaves = 0,
            lateIn = 0,
            absents = 0,
            noIssue = 0;

        for (let i = 0; i < attendanceData.length; i++) {
            if (attendanceData[i].type === 'LEAVE') {
                totalLeaves += 1;
            } else if (attendanceData[i].hasIssue && attendanceData[i]?.in?.lateArrival) {
                lateIn += 1;
            } else if (attendanceData[i].type === 'ABSENT') {
                absents += 1;
            } else if (attendanceData[i].type !== 'WEEKLY OFF') {
                noIssue += 1;
            }
        }

        return {
            totalLeaves,
            lateIn,
            absents,
            noIssue,
        };
    }, [attendanceData]);

    return {
        isLoading,
        attendanceSummary,
        eventLoading,
        data,
    };
};
