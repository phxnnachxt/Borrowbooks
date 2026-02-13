import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { authApi } from '@/api';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.login({ username, password });
      if (response.user.role === 'ADMIN') {
        router.replace('/(admin)/members');
      } else {
        router.replace('/(user)');
      }
    } catch (error: any) {
      Alert.alert('Login Failed', error.response?.data?.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    // เปลี่ยนพื้นหลังเป็น Slate-50 เพื่อให้ดูไม่ขาวจ้าจนเกินไป
    <View className="flex-1 justify-center p-8 bg-slate-50">
      <View className="mb-10 items-center">
        {/* ส่วนหัวข้อ: ใช้ Slate-900 และเพิ่มระยะห่างให้ดูโปร่ง */}
        <Text className="text-4xl font-black text-slate-900 tracking-tight">Welcome</Text>
        <Text className="text-slate-400 mt-2 text-base">Sign in to continue</Text>
      </View>
      
      <View className="space-y-5">
        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">Username</Text>
          <TextInput
            // Input: ใช้ขอบสี Slate-200 และพื้นหลังขาวบริสุทธิ์เพื่อให้ดูสะอาด
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-slate-800"
            placeholder="Enter your username"
            placeholderTextColor="#94a3b8"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
        </View>

        <View>
          <Text className="text-slate-700 mb-2 font-bold ml-1">Password</Text>
          <TextInput
            className="border border-slate-200 rounded-2xl p-4 bg-white shadow-sm text-slate-800"
            placeholder="Enter your password"
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {/* ปุ่ม Login: เปลี่ยนจาก Blue เป็น Indigo-600 และเพิ่มความโค้งมน */}
        <TouchableOpacity 
          className={`bg-indigo-600 rounded-2xl p-5 mt-6 shadow-lg shadow-indigo-200 ${loading ? 'opacity-70' : ''}`}
          onPress={handleLogin}
          disabled={loading}
          style={{ elevation: 5 }}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-black text-lg">Sign In</Text>
          )}
        </TouchableOpacity>

        {/* ส่วนล่าง: ปรับสี Text ให้ดูซอฟต์ลง */}
        <View className="flex-row justify-center mt-6">
          <Text className="text-slate-500 font-medium">Don't have an account? </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity>
              <Text className="text-indigo-600 font-black">Register</Text>
            </TouchableOpacity>
          </Link>
        </View>

      </View>
    </View>
  );
}