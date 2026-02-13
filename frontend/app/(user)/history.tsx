import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, RefreshControl, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { borrowApi, Borrow, User, BorrowStatus } from '@/api';

export default function HistoryScreen() {
  const [history, setHistory] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (!userStr) return;
      const user: User = JSON.parse(userStr);

      const data = await borrowApi.getAll();
      const userHistory = data.filter(b => b.user_id === user.id);
      setHistory(userHistory.sort((a, b) => {
        const dateA = a.borrow_date ? new Date(a.borrow_date).getTime() : 0;
        const dateB = b.borrow_date ? new Date(b.borrow_date).getTime() : 0;
        return dateB - dateA;
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  // แถบสถานะสี (Status Badge)
  const StatusBadge = ({ status }: { status: BorrowStatus }) => {
    const isBorrowed = status === BorrowStatus.BORROWED;
    return (
      <View className={`px-3 py-1 rounded-full ${isBorrowed ? 'bg-amber-100' : 'bg-emerald-100'}`}>
        <Text className={`text-xs font-bold ${isBorrowed ? 'text-amber-700' : 'text-emerald-700'}`}>
          {status.toUpperCase()}
        </Text>
      </View>
    );
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#6366f1" />
        <Text className="mt-4 text-slate-500 font-medium">Loading your history...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />
        }
        ListHeaderComponent={() => (
          <View className="mb-6">
            <Text className="text-3xl font-black text-slate-800">Activity</Text>
            <Text className="text-slate-500">Track your book rentals and returns</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <View className="mb-6">
            {/* แสดงวันที่กลุ่มใหญ่ */}
            <View className="flex-row items-center mb-3">
               <View className="h-[1px] flex-1 bg-slate-200" />
               <Text className="mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                 Transaction ID: {item.id.slice(0, 8)}
               </Text>
               <View className="h-[1px] flex-1 bg-slate-200" />
            </View>

            {item.borrow_details?.map(detail => (
              <View 
                key={detail.id} 
                className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex-row items-start mb-3"
                style={{ elevation: 2 }}
              >
                {/* Icon Container */}
                <View className={`w-12 h-12 rounded-2xl items-center justify-center ${item.status === BorrowStatus.BORROWED ? 'bg-indigo-50' : 'bg-emerald-50'}`}>
                  <Ionicons 
                    name={item.status === BorrowStatus.BORROWED ? "book" : "checkmark-done-circle"} 
                    size={24} 
                    color={item.status === BorrowStatus.BORROWED ? "#6366f1" : "#10b981"} 
                  />
                </View>

                {/* Content */}
                <View className="flex-1 ml-4">
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1 mr-2">
                      <Text className="text-lg font-bold text-slate-800 leading-tight" numberOfLines={1}>
                        {detail.book?.title || 'Untitled Book'}
                      </Text>
                      <Text className="text-slate-400 text-sm mt-1">
                        {item.status === BorrowStatus.RETURNED 
                          ? `Back on ${item.return_date ? new Date(item.return_date).toLocaleDateString() : 'N/A'}` 
                          : `Due on ${item.borrow_date ? new Date(item.borrow_date).toLocaleDateString() : 'N/A'}`}
                      </Text>
                    </View>
                    <StatusBadge status={item.status} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
        ListEmptyComponent={() => (
          <View className="items-center mt-20">
            <View className="bg-slate-100 p-6 rounded-full mb-4">
              <Ionicons name=" receipt-outline" size={48} color="#cbd5e1" />
            </View>
            <Text className="text-xl font-bold text-slate-400">No activities yet</Text>
            <Text className="text-slate-400 text-center px-10 mt-2">
              When you borrow books, they will appear here.
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}