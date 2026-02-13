import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bookApi, categoryApi, Category } from '@/api';

export default function AddBookScreen() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [copies, setCopies] = useState('1');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await categoryApi.getAll();
      setCategories(data);
      if (data.length > 0) setSelectedCategory(data[0].id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddBook = async () => {
    if (!title || !author) {
      Alert.alert('Error', 'Title and Author are required');
      return;
    }

    setLoading(true);
    try {
      await bookApi.create({
        title,
        author,
        isbn,
        category_id: selectedCategory || undefined,
        total_copies: parseInt(copies),
        available_copies: parseInt(copies),
      });
      
      Alert.alert('Success', 'Book added to database');
      setTitle('');
      setAuthor('');
      setIsbn('');
      setCopies('1');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add book');
    } finally {
      setLoading(false);
    }
  };

  return (
    // เปลี่ยนพื้นหลังเป็น Slate-50 เพื่อให้ Input สีขาวลอยเด่นขึ้น
    <ScrollView className="flex-1 bg-slate-50 p-6">
      <Text className="text-slate-400 mb-6 font-black uppercase text-[10px] tracking-[2px]">Book Details</Text>
      
      <View className="space-y-4">
        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">Book Title *</Text>
          <TextInput
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-slate-800"
            placeholder="e.g. The Great Gatsby"
            placeholderTextColor="#94a3b8"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">Author *</Text>
          <TextInput
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-slate-800"
            placeholder="e.g. F. Scott Fitzgerald"
            placeholderTextColor="#94a3b8"
            value={author}
            onChangeText={setAuthor}
          />
        </View>

        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">ISBN</Text>
          <TextInput
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-slate-800"
            placeholder="978-3-16-148410-0"
            placeholderTextColor="#94a3b8"
            value={isbn}
            onChangeText={setIsbn}
          />
        </View>

        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row py-2">
            {categories.map(cat => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                // เปลี่ยนจาก Red เป็น Emerald (เขียวมรกต)
                className={`px-5 py-2.5 rounded-full border mr-2 ${selectedCategory === cat.id ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-slate-200 shadow-sm'}`}
              >
                <Text className={`font-bold ${selectedCategory === cat.id ? 'text-white' : 'text-slate-500'}`}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View className="w-28">
          <Text className="text-slate-700 mb-2 font-bold ml-1">Copies</Text>
          <TextInput
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-center font-bold text-slate-800"
            keyboardType="numeric"
            value={copies}
            onChangeText={setCopies}
          />
        </View>

        {/* ปุ่มกดยืนยัน: เปลี่ยนจาก Red เป็น Emerald-600 */}
        <TouchableOpacity 
          className={`bg-emerald-600 rounded-2xl p-5 mt-8 shadow-lg flex-row justify-center items-center ${loading ? 'opacity-70' : ''}`}
          onPress={handleAddBook}
          disabled={loading}
          style={{ elevation: 4 }}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="cloud-upload" size={22} color="white" />
              <Text className="text-white font-black text-lg ml-3">Save to Collection</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
      <View className="h-10" /> 
    </ScrollView>
  );
}