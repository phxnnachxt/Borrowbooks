import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, User, bookApi, Book } from '@/api';

export default function UserHome() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      if (userStr) setUser(JSON.parse(userStr));
      
      const books = await bookApi.getAll();
      setFeaturedBooks(books.slice(0, 5));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await authApi.logout();
    router.replace('/(auth)/login');
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-[#fafaf9]">
        <ActivityIndicator size="large" color="#1e3a2f" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-stone-50">
      {/* Header: Forest Green Theme */}
      <View className="bg-[#1e3a2f] p-8 pt-14 rounded-b-[45px] shadow-2xl">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-stone-300 text-sm font-medium tracking-widest uppercase">Welcome</Text>
            <Text className="text-[#e7e5e4] text-3xl font-serif font-bold mt-1">
              {user?.firstname || 'Reader'}
            </Text>
          </View>
          <TouchableOpacity 
            className="bg-stone-200/10 p-3 rounded-full border border-stone-100/20"
            onPress={handleLogout}
          >
            <Ionicons name="power" size={22} color="#e7e5e4" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="p-6">
        <Text className="text-xl font-bold text-stone-800 mb-5 tracking-tight">Library Services</Text>
        <View className="flex-row flex-wrap justify-between">
          <ActionCard 
            title="Browse" 
            icon="search-outline" 
            color="bg-stone-200" 
            iconColor="#44403c"
            onPress={() => router.push('/books')}
          />
          <ActionCard 
            title="Borrow" 
            icon="book-outline" 
            color="bg-[#dcfce7]" 
            iconColor="#166534"
            onPress={() => router.push('/borrow')}
          />
          <ActionCard 
            title="Return" 
            icon="arrow-undo-outline" 
            color="bg-[#ffedd5]" 
            iconColor="#9a3412"
            onPress={() => router.push('/return')}
          />
          <ActionCard 
            title="History" 
            icon="receipt-outline" 
            color="bg-[#fef9c3]" 
            iconColor="#854d0e"
            onPress={() => router.push('/history')}
          />
        </View>

        <View className="flex-row justify-between items-end mt-10 mb-5">
            <View>
                <Text className="text-xl font-bold text-stone-800">New Arrivals</Text>
                <View className="h-1 w-8 bg-[#bc6c25] mt-1 rounded-full" />
            </View>
            <TouchableOpacity onPress={() => router.push('/books')}>
                <Text className="text-[#bc6c25] font-bold">View More</Text>
            </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row pb-4">
          {featuredBooks.map(book => (
            <BookCard key={book.id} title={book.title} author={book.author} />
          ))}
          {featuredBooks.length === 0 && (
            <View className="py-10 px-6 bg-stone-100 rounded-3xl border border-dashed border-stone-300 w-full items-center">
                <Text className="text-stone-400 font-medium">No books available right now</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

function ActionCard({ title, icon, color, iconColor, onPress }: any) {
  return (
    <TouchableOpacity 
      className={`${color} w-[48%] p-5 rounded-2xl mb-4 flex-row items-center shadow-sm`}
      onPress={onPress}
    >
      <View className="bg-white/40 p-2 rounded-lg mr-3">
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text className="text-stone-800 font-bold text-sm">{title}</Text>
    </TouchableOpacity>
  );
}

function BookCard({ title, author }: any) {
  return (
    <View className="bg-white p-2 rounded-3xl shadow-md shadow-stone-200 border border-stone-100 mr-5 w-44">
      <View className="bg-[#f5f5f4] h-52 rounded-2xl mb-3 items-center justify-center overflow-hidden">
        {/* จำลองปกหนังสือด้วยสีโทนน้ำตาล */}
        <View className="absolute inset-0 bg-[#a8a29e]/10" />
        <Ionicons name="journal-outline" size={50} color="#d6d3d1" />
      </View>
      <View className="px-2 pb-2">
        <Text className="font-bold text-stone-800 text-base" numberOfLines={1}>{title}</Text>
        <Text className="text-stone-500 text-xs mt-1 italic" numberOfLines={1}>{author}</Text>
      </View>
    </View>
  );
}