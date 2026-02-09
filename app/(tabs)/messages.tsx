import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MessagesScreen() {
  const [msg, setMsg] = useState('');
  const [chatData, setChatData] = useState<{id: string, text: string, isMe: boolean}[]>([]);

  // โหลดแชทเก่าที่เคยคุยไว้
  useEffect(() => {
    loadChat();
  }, []);

  const loadChat = async () => {
    const savedChat = await AsyncStorage.getItem('@saved_chat');
    if (savedChat) setChatData(JSON.parse(savedChat));
    else {
      // ถ้าไม่มีข้อมูล ให้มีข้อความต้อนรับเริ่มต้น
      setChatData([{ id: '1', text: 'สวัสดีครับ ยินดีที่ได้รู้จัก!', isMe: false }]);
    }
  };

  // ฟังก์ชันส่งข้อความ (Save)
  const sendMsg = async () => {
    if (!msg.trim()) return;
    const newMsg = { id: Date.now().toString(), text: msg, isMe: true };
    const updatedChat = [...chatData, newMsg];
    setChatData(updatedChat);
    await AsyncStorage.setItem('@saved_chat', JSON.stringify(updatedChat));
    setMsg('');
  };

  // ฟังก์ชันลบข้อความ (Delete) - กดค้างที่ลูกโป่ง
  const deleteMsg = (id: string) => {
    Alert.alert("ลบข้อความ", "ต้องการลบข้อความนี้ใช่ไหม?", [
      { text: "ยกเลิก" },
      { text: "ลบ", style: "destructive", onPress: async () => {
        const filtered = chatData.filter(item => item.id !== id);
        setChatData(filtered);
        await AsyncStorage.setItem('@saved_chat', JSON.stringify(filtered));
      }}
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container} keyboardVerticalOffset={90}>
      <View style={styles.header}>
         <Text style={styles.headerTitle}>Gemini AI</Text>
      </View>
      
      <FlatList
        data={chatData}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            onLongPress={() => deleteMsg(item.id)} 
            activeOpacity={0.8}
            style={[styles.bubble, item.isMe ? styles.myBubble : styles.theirBubble]}
          >
            <Text style={{ color: item.isMe ? 'white' : 'black', fontSize: 16 }}>{item.text}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ padding: 20 }}
      />

      <View style={styles.inputArea}>
        <TextInput 
          value={msg} 
          onChangeText={setMsg} 
          placeholder="พิมพ์ข้อความ..." 
          style={styles.input} 
        />
        <TouchableOpacity onPress={sendMsg} style={styles.sendCircle}>
          <FontAwesome6 name="paper-plane" size={18} color="white" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  header: { paddingTop: 60, paddingBottom: 15, alignItems: 'center', borderBottomWidth: 0.5, borderColor: '#eee' },
  headerTitle: { fontSize: 18, fontWeight: 'bold' },
  bubble: { maxWidth: '80%', padding: 12, borderRadius: 20, marginBottom: 15 },
  myBubble: { alignSelf: 'flex-end', backgroundColor: '#007AFF', borderBottomRightRadius: 4 },
  theirBubble: { alignSelf: 'flex-start', backgroundColor: '#E9E9EB', borderBottomLeftRadius: 4 },
  inputArea: { flexDirection: 'row', padding: 15, borderTopWidth: 0.5, borderColor: '#eee', alignItems: 'center', backgroundColor: 'white', paddingBottom: 35 },
  input: { flex: 1, backgroundColor: '#F0F0F0', borderRadius: 25, paddingHorizontal: 20, height: 45, marginRight: 10 },
  sendCircle: { width: 45, height: 45, borderRadius: 22.5, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' }
});