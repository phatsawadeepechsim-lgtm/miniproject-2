import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Image, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePosts } from '../../hooks/usePosts'; 
import { FontAwesome6 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ThreadScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { getPosts, updatePosts } = usePosts();
  const [post, setPost] = useState<any>(null);
  const [txt, setTxt] = useState('');

  useEffect(() => { load(); }, [id]);

  const load = async () => {
    const all = await getPosts();
    const found = all.find((p: any) => p.id === id);
    if (found) setPost({ ...found, comments: found.comments || [] });
  };

  const addComment = async () => {
    if (!txt.trim() || !post) return;
    const name = await AsyncStorage.getItem('@user_name') || 'User';
    const avatar = await AsyncStorage.getItem('@user_avatar');

    const newComment = { id: Date.now().toString(), text: txt, userName: name, userAvatar: avatar };
    const all = await getPosts();
    const updated = all.map((p: any) => p.id === id ? { ...p, comments: [...(p.comments || []), newComment] } : p);

    await updatePosts(updated); // บันทึกถาวร
    setTxt('');
    load();
  };

  const deleteComment = (commentId: string) => {
    Alert.alert("ลบคอมเมนต์", "ลบข้อความนี้ใช่ไหม?", [
      { text: "ยกเลิก" },
      { text: "ลบ", style: "destructive", onPress: async () => {
          const all = await getPosts();
          const updated = all.map((p: any) => p.id === id ? { ...p, comments: p.comments.filter((c: any) => c.id !== commentId) } : p);
          await updatePosts(updated);
          load();
        } 
      }
    ]);
  };

  if (!post) return <View style={styles.center}><Text>กำลังโหลด...</Text></View>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container} keyboardVerticalOffset={100}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><FontAwesome6 name="arrow-left" size={20} color="black" /></TouchableOpacity>
        <Text style={styles.headerTitle}>Thread</Text>
        <View style={{ width: 20 }} />
      </View>

      <FlatList
        data={post.comments}
        keyExtractor={item => item.id}
        ListHeaderComponent={() => (
          <View style={styles.mainPost}>
            <Text style={styles.postText}>{post.text}</Text>
            {post.image && <Image source={{ uri: post.image }} style={styles.postImg} />}
            <View style={styles.divider} />
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.cRow} onLongPress={() => deleteComment(item.id)}>
            <View style={[styles.avatarMini, { backgroundColor: item.userAvatar ? 'transparent' : '#eee' }]}>
               {item.userAvatar && <Image source={{ uri: item.userAvatar }} style={styles.avatarMini} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cUser}>{item.userName}</Text>
              <Text style={styles.cText}>{item.text}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <View style={styles.inputPart}>
        <TextInput value={txt} onChangeText={setTxt} placeholder="ตอบกลับ..." style={styles.input} />
        <TouchableOpacity onPress={addComment}><Text style={styles.sendBtn}>โพสต์</Text></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderBottomWidth: 0.5, borderColor: '#eee', paddingTop: 50, alignItems: 'center' },
  headerTitle: { fontWeight: 'bold', fontSize: 16 },
  mainPost: { padding: 15 },
  postText: { fontSize: 17, marginBottom: 12 },
  postImg: { width: '100%', height: 230, borderRadius: 12 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },
  cRow: { flexDirection: 'row', padding: 15 },
  avatarMini: { width: 36, height: 36, borderRadius: 18, marginRight: 12, overflow: 'hidden' },
  cUser: { fontWeight: 'bold', fontSize: 14 },
  cText: { fontSize: 14, color: '#333' },
  inputPart: { flexDirection: 'row', padding: 15, borderTopWidth: 0.5, borderColor: '#eee', alignItems: 'center', paddingBottom: 40 },
  input: { flex: 1, backgroundColor: '#f5f5f5', borderRadius: 20, paddingHorizontal: 15, height: 45, marginRight: 12 },
  sendBtn: { color: '#0095f6', fontWeight: 'bold' }
});