import React, {useMemo, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Animated, RefreshControl, FlatList, InteractionManager} from 'react-native';
import CustomTabHeader from '../components/CustomTabHeader';
import {widthPercentageToDP as wp, heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {Colors} from '../common/colors';
import HistoryScreen from './LeaveScreen/HistoryScreen';
import ApprovalsScreen from './LeaveScreen/ApprovalsScreen';
import {useAuthStore} from '../store/authStore';
import {postData} from '../utils/apiHelper';
import {CircularProgress, SmallCircularProgress} from '../components/CircleComponents';
import SegmentedControl from '../components/SegmentedControl';
import {useNavigation} from '../hooks/useNavigation';
import {ANIMATION_DIRECTION, ANIMATION_TYPE, SkaletonView} from 'react-native-skaleton-kit';
import {useQuery, useQueryClient} from '@tanstack/react-query';

const option = [
    {
        name: 'History',
        index: 0,
    },
    {
        name: 'Approvals',
        index: 1,
    },
];

const MyLeaveScreen = () => {
    const navigation = useNavigation();
    const queryClient = useQueryClient();

    // ZUSTAND STATES --------------------------------------------->
    const {token, deviceId, logout} = useAuthStore();

    // LOADING STATES ---------------------------------------------->
    const [refreshing, setRefreshing] = useState(false);
    const [selectOption, setSelectOption] = useState(0);

    // FETCH API HANDLING ------------------------------->
    const fetchData = async () => {
        const initialPostData = {
            token: token,
            deviceId: deviceId,
        };

        const url = 'https://illimitable.in/app/mobile/my-leave-balance.json';
        const res = await postData(url, initialPostData, logout);

        return res;
    };

    const {isLoading, error, data} = useQuery({
        queryKey: ['myLeaveBalance'],
        queryFn: fetchData,
        staleTime: 0,
    });

    // <-----------------------PULL DOWN TO REFRESH----------------------------->
    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([
            queryClient.refetchQueries({queryKey: ['myLeaveBalance']}),
            queryClient.refetchQueries({queryKey: ['leaveHistory']}),
            queryClient.refetchQueries({queryKey: ['leaveApprovals']}),
        ]);
        setRefreshing(false);
    };

    // ----- derived numbers (0 while loading) -----
    const totalLeaves = data?.doc?.totalLeaves ?? 0;
    const usedLeaves = data?.doc?.usedLeaves ?? 0;
    const totalLeft = totalLeaves - usedLeaves;
    const totalPct = totalLeaves === 0 ? 0 : (totalLeft / totalLeaves) * 100;

    const renderItem = () => (
        <>
            {/* 3 Circles view */}
            <View style={styles.mainCircleContainer}>
                {/* Casual Leaves */}
                <SmallCircularProgress
                    size={wp(15)}
                    maxCount={data?.doc?.leaveTypes[0]?.maxCount ?? 0}
                    days={data?.doc?.leaveTypes[0]?.days ?? 0}
                    color={data?.doc?.leaveTypes[0]?.name === 'Casual Leave' ? '#06D6A0' : '#FF9F1C'}
                    title={data?.doc?.leaveTypes[0]?.name ?? 'Casual Leave'}
                />

                {/* Leave Balance */}
                <CircularProgress
                    size={wp(46)}
                    strokeWidth={16}
                    percentage={totalPct}
                    color="#C183E3"
                    textValue={totalLeaves} // Send the max Value for the animation calculation
                    leaveBalanceOrNot
                    customTextStyle={styles.balanceNumber}
                />

                {/* Sick Leaves */}
                <SmallCircularProgress
                    size={wp(15)}
                    maxCount={data?.doc?.leaveTypes[1]?.maxCount ?? 0}
                    days={data?.doc?.leaveTypes[1]?.days ?? 0}
                    color={data?.doc?.leaveTypes[1]?.name === 'Casual Leave' ? '#06D6A0' : '#FF9F1C'}
                    title={data?.doc?.leaveTypes[1]?.name ?? 'Sick Leave'}
                />
            </View>

            {/* Leave Stats */}
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}>
                        {/* <View style={styles.statDot} /> */}
                        <Text style={styles.statLabel}>Total Leave</Text>
                    </View>
                    <Text style={styles.statValue}>{data?.doc?.totalLeaves}</Text>
                </View>
                <View style={styles.statItem}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}>
                        <Text style={styles.statLabel}>Used Leave</Text>
                    </View>
                    <Text style={styles.statValue}>{data?.doc?.usedLeaves}</Text>
                </View>
            </View>

            {/* Tabs Toggle */}
            <SegmentedControl options={option} selectOptions={selectOption} onOptionPress={setSelectOption} />

            {/* History / Approvals */}
            <View style={{marginTop: hp(2)}}>{selectOption ? <ApprovalsScreen key="approvals" /> : <HistoryScreen key="history" />}</View>

            <View style={{height: hp(5)}} />
        </>
    );

    return (
        <View style={styles.container}>
            <CustomTabHeader title="My Leave" />

            <FlatList
                data={[{key: 'static'}]} // FlatList requires data, so we pass a dummy static item
                renderItem={renderItem}
                keyExtractor={item => item.key}
                scrollEventThrottle={16}
                stickyHeaderIndices={[2]} // Keep the tabsContainer sticky
                contentContainerStyle={styles.scrollViewStyle}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            />

            {/* Floating Action Button with Animated Opacity */}
            <View style={[styles.fab]}>
                <TouchableOpacity style={styles.fabButton} onPress={() => navigation.push('ApplyForLeave')} activeOpacity={0.7}>
                    <Text style={styles.fabIcon}>+</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    loader: {marginTop: hp(5)},
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollViewStyle: {
        flexGrow: 1,
        paddingHorizontal: wp(5),
        marginBottom: hp(2),
        // paddingBottom: hp(4),
        // backgroundColor: 'yellow',
    },
    mainCircleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginVertical: hp(1.5),
    },
    balanceNumber: {
        fontSize: wp(10),
        fontWeight: 'bold',
        color: '#333',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: hp(1),
    },
    statItem: {
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 14,
        color: Colors.GREY,
        marginBottom: 5,
        fontWeight: 'bold',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    fab: {
        position: 'absolute',
        width: wp(16),
        height: wp(16),
        alignItems: 'center',
        justifyContent: 'center',
        top: hp(85),
        right: wp(6),
        backgroundColor: Colors.LIGHT_BLUE,
        borderRadius: wp(10),
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
    },
    fabIcon: {
        fontSize: 24,
        color: 'white',
    },
    fabButton: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default MyLeaveScreen;
