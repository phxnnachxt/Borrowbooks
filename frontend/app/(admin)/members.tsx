import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { userApi, User, authApi } from '@/api';

export default function MemberListScreen() {
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const data = await userApi.getAll();
      setMembers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    router.replace('/(auth)/login');
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchMembers();
  };

  if (loading && !refreshing) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50">
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">
      <View className="p-5 bg-white border-b border-slate-100 flex-row justify-between items-center">
        <Text className="text-2xl font-black text-slate-900">Manage Members</Text>
        <TouchableOpacity 
          onPress={handleLogout}
          className="p-2 bg-rose-50 rounded-full" 
        >
          <Ionicons name="log-out" size={22} color="#f43f5e" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={members}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0f172a" />}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View className="flex-row items-center p-4 bg-white rounded-3xl mb-4 shadow-sm border border-slate-100">
            <View className="w-14 h-14 bg-indigo-600 rounded-2xl items-center justify-center mr-4">
              <Text className="text-white font-black text-xl">
                {item.firstname ? item.firstname[0].toUpperCase() : item.username[0].toUpperCase()}
              </Text>
            </View>

            <View className="flex-1">
              <Text className="font-bold text-slate-800 text-lg leading-tight">
                {item.firstname} {item.lastname}
              </Text>
              <Text className="text-slate-400 text-sm">@{item.username}</Text>
            </View>

            <View className="items-end">
              <View className={`px-3 py-1 rounded-full ${item.role === 'ADMIN' ? 'bg-rose-100' : 'bg-slate-100'}`}>
                <Text className={`text-[10px] font-black tracking-tighter ${item.role === 'ADMIN' ? 'text-rose-600' : 'text-slate-500'}`}>
                  {item.role}
                </Text>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}