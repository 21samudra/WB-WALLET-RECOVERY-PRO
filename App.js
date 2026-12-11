import { Buffer } from 'buffer';
global.Buffer = global.Buffer || Buffer;
import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, TouchableOpacity, ScrollView, StyleSheet, 
  Alert, SafeAreaView, TextInput, Image, Linking, Platform 
} from 'react-native';
import * as Crypto from 'expo-crypto';
import * as Clipboard from 'expo-clipboard';

// Simplified dependencies for Expo Snack
const bip39 = require('bip39');
const WORDLIST = bip39.wordlists.english;
const SUPPORT_LINK = "https://linktr.ee/samudramatak"; 

let InAppPurchases;
try { InAppPurchases = require('expo-in-app-purchases'); } catch (e) { InAppPurchases = null; }

export default function App() {
  const [tab, setTab] = useState('FIND'); 
  const [seeds, setSeeds] = useState([]); 
  const [recIn, setRecIn] = useState('');
  const [chkIn, setChkIn] = useState(''); // Wallet Address Input
  const [balRes, setBalRes] = useState('0.0000');
  const [isPro, setIsPro] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const tRef = useRef(null);

  // --- BILLING ---
  useEffect(() => {
    if (InAppPurchases && Platform.OS === 'android') {
      async function setupIAP() {
        try {
          await InAppPurchases.connectAsync();
          InAppPurchases.setPurchaseListener(({ responseCode, results }) => {
            if (responseCode === 0) { // OK
              results.forEach(p => { if (!p.acknowledged) { setIsPro(true); InAppPurchases.finishTransactionAsync(p, true); }});
            }
          });
        } catch (e) { console.log("IAP Offline"); }
      }
      setupIAP();
    }
    return () => clearTimeout(tRef.current);
  }, []);

  const handleUnlock = async () => {
    if (!InAppPurchases || Platform.OS !== 'android') {
      return Alert.alert("Pro Upgrade", "Simulate Payment?", [{ text: "Pay $100", onPress: () => setIsPro(true) }, { text: "Cancel" }]);
    }
    try { await InAppPurchases.purchaseItemAsync('wb_pro_unlock'); } catch (e) { Alert.alert("Error", "Billing Error"); }
  };

  // --- RECOVERY LOGIC ---
  const findWord = (index) => {
    if (index > 11 && !isPro) return Alert.alert("Pro Required", "Positions 12-24 require Pro ($100).", [{ text: "Buy", onPress: handleUnlock }]);
    const w = recIn.trim().split(/\s+/).filter(x => x !== "");
    if (w.length !== 11 && w.length !== 23) return Alert.alert("Error", "Enter 11 or 23 words.");
    let found = [];
    for (let word of WORDLIST) {
      let m = [...w]; m.splice(index - 1, 0, word);
      if (bip39.validateMnemonic(m.join(' '))) found.push(m.join(' '));
    }
    setSeeds(prev => [...found, ...prev]);
  };

  const fixOrder = () => {
    if (!isPro) return Alert.alert("Pro Required", "Turbo Fix Order is a Pro feature.");
    const words = recIn.trim().split(/\s+/).filter(x => x !== "");
    if (words.length < 12) return Alert.alert("Error", "Enter words.");
    if (isRunning) { setIsRunning(false); clearTimeout(tRef.current); return; }
    
    setIsRunning(true);
    const runTurbo = () => {
      let batch = [];
      for (let i = 0; i < 100; i++) {
        let s = [...words].sort(() => Math.random() - 0.5).join(' ');
        if (bip39.validateMnemonic(s)) batch.push(s);
      }
      if (batch.length > 0) setSeeds(p => [...batch, ...p].slice(0, 500));
      tRef.current = setTimeout(() => {
        setIsRunning(curr => { if (curr) { runTurbo(); return true; } return false; });
      }, 0);
    };
    runTurbo();
  };

  // --- ASSET CHECKER (BTC, ETH, SOL) ---
  const checkBalance = async (coin) => {
    setBalRes("SCANNING...");
    const addr = chkIn.trim();
    if (!addr) return setBalRes("EMPTY");

    try {
      if (coin === 'SOL') {
        const r = await fetch('https://api.mainnet-beta.solana.com', {
          method: 'POST', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({jsonrpc:"2.0", id:1, method:"getBalance", params:[addr]})
        });
        const d = await r.json(); 
        setBalRes(d.result ? `${(d.result.value/1e9).toFixed(4)} SOL` : "NOT FOUND");
      } else if (coin === 'BTC') {
        const r = await fetch(`https://blockchain.info/q/addressbalance/${addr}`);
        const d = await r.text(); 
        setBalRes(!isNaN(d) ? `${(parseInt(d)/1e8).toFixed(4)} BTC` : "NOT FOUND");
      } else if (coin === 'ETH') {
        const r = await fetch(`https://api.blockcypher.com/v1/eth/main/addrs/${addr}/balance`);
        const d = await r.json(); 
        setBalRes(d.balance !== undefined ? `${(d.balance/1e18).toFixed(4)} ETH` : "NOT FOUND");
      }
    } catch (e) { setBalRes("ERROR"); }
  };

  return (
    <SafeAreaView style={S.container}>
      <View style={S.header}>
        <Image source={require('./icon.jpeg')} style={S.logo} />
        <Text style={S.title}>WB WALLET RECOVERY PRO</Text>
      </View>

      <View style={S.nav}>
        <TouchableOpacity onPress={()=>setTab('FIND')} style={[S.t, tab==='FIND'&&S.a]}><Text style={S.tX}>RECOVER</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=>setTab('GEN')} style={[S.t, tab==='GEN'&&S.a]}><Text style={S.tX}>GENERATE</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=>setTab('CHK')} style={[S.t, tab==='CHK'&&S.a]}><Text style={S.tX}>CHECKER</Text></TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={true}>
        {tab === 'FIND' && (
          <View style={S.p15}>
            <TextInput style={S.input} placeholder="Paste words here..." placeholderTextColor="#444" multiline value={recIn} onChangeText={setRecIn} />
            <View style={S.row}>
              <TouchableOpacity style={[S.btn, isRunning && S.red]} onPress={fixOrder}><Text style={S.bX}>{isRunning ? "STOP" : "FIX ORDER"}</Text></TouchableOpacity>
              <TouchableOpacity style={S.btn} onPress={()=>{setRecIn(''); setSeeds([]);}}><Text style={S.bX}>RESET</Text></TouchableOpacity>
            </View>
            <View style={S.grid}>
              {[...Array(24)].map((_, i) => (
                <TouchableOpacity key={i} style={[S.wB, (i > 10 && !isPro) ? S.lB : S.vB]} onPress={() => findWord(i+1)}>
                  <Text style={S.bX}>Pos {i+1} {(i > 10 && !isPro) ? '🔒' : ''}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={S.premiumBox}>
               <TouchableOpacity style={S.payBtn} onPress={handleUnlock}><Text style={S.payTxt}>UNLOCK PRO LICENSE ($100)</Text></TouchableOpacity>
               <TouchableOpacity style={S.supportBtn} onPress={()=>Linking.openURL(SUPPORT_LINK)}><Text style={S.supportTxt}>🌐 CONTACT SUPPORT</Text></TouchableOpacity>
            </View>
          </View>
        )}

        {tab === 'GEN' && (
          <View style={S.p15}>
            <TouchableOpacity style={S.genBtn} onPress={async()=>{const b=await Crypto.getRandomBytesAsync(16); setSeeds([bip39.entropyToMnemonic(Buffer.from(b)), ...seeds]);}}><Text style={S.bX}>GENERATE 12 WORDS</Text></TouchableOpacity>
            <TouchableOpacity style={S.genBtn} onPress={async()=>{const b=await Crypto.getRandomBytesAsync(32); setSeeds([bip39.entropyToMnemonic(Buffer.from(b)), ...seeds]);}}><Text style={S.bX}>GENERATE 24 WORDS</Text></TouchableOpacity>
          </View>
        )}

        {tab === 'CHK' && (
          <View style={S.p15}>
            <TextInput style={S.inputLarge} placeholder="Enter Wallet Address..." placeholderTextColor="#444" value={chkIn} onChangeText={setChkIn} />
            <View style={S.row}>
              <TouchableOpacity style={S.cBtn} onPress={()=>checkBalance('BTC')}><Text style={S.bX}>BTC</Text></TouchableOpacity>
              <TouchableOpacity style={S.cBtn} onPress={()=>checkBalance('ETH')}><Text style={S.bX}>ETH</Text></TouchableOpacity>
              <TouchableOpacity style={S.cBtn} onPress={()=>checkBalance('SOL')}><Text style={S.bX}>SOL</Text></TouchableOpacity>
            </View>
            <View style={S.balBox}><Text style={S.balVal}>{balRes}</Text></View>
          </View>
        )}

        {seeds.length > 0 && (tab === 'FIND' || tab === 'GEN') && (
          <View style={S.listArea}>
            <View style={S.row}>
              <TouchableOpacity onPress={()=>{Clipboard.setStringAsync(seeds.join('\n')); Alert.alert("Copied!");}} style={S.actionBtn}><Text style={S.actionTxt}>COPY ALL</Text></TouchableOpacity>
              <TouchableOpacity onPress={()=>setSeeds([])} style={S.actionBtnRed}><Text style={S.actionTxt}>CLEAR LIST</Text></TouchableOpacity>
            </View>
            {seeds.map((s, i) => (
              <View key={i} style={S.card}><Text style={S.grn}>{s}</Text><TouchableOpacity onPress={()=>Clipboard.setStringAsync(s)} style={S.innerCp}><Text style={S.innerCpT}>COPY</Text></TouchableOpacity></View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B0E11', paddingTop: 40 },
  header: { alignItems: 'center', marginBottom: 15 },
  logo: { width: 50, height: 50, borderRadius: 10 },
  title: { color: '#F3BA2F', fontSize: 13, fontWeight: 'bold', marginTop: 5 },
  p15: { paddingHorizontal: 15 },
  nav: { flexDirection: 'row', backgroundColor: '#1E2329', marginHorizontal: 15, borderRadius: 10, padding: 4, marginBottom: 15 },
  t: { flex: 1, padding: 12, alignItems: 'center' },
  a: { backgroundColor: '#2B3139', borderRadius: 8 },
  tX: { color: '#F3BA2F', fontWeight: 'bold', fontSize: 10 },
  input: { backgroundColor: '#15181D', color: '#fff', padding: 12, borderRadius: 10, height: 60, marginBottom: 10 },
  inputLarge: { backgroundColor: '#15181D', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  btn: { backgroundColor: '#222', padding: 12, borderRadius: 8, width: '48%', alignItems: 'center' },
  red: { backgroundColor: '#FF3B30' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  wB: { width: '23%', padding: 10, borderRadius: 6, marginBottom: 8, alignItems: 'center' },
  vB: { backgroundColor: '#2E7D32' },
  lB: { backgroundColor: '#222' },
  bX: { color: '#fff', fontSize: 8, fontWeight: 'bold' },
  premiumBox: { marginTop: 10, padding: 10, backgroundColor: '#1E2329', borderRadius: 10 },
  payBtn: { backgroundColor: '#F3BA2F', padding: 12, borderRadius: 8, alignItems: 'center' },
  payTxt: { color: '#000', fontWeight: 'bold', fontSize: 10 },
  supportBtn: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  supportTxt: { color: '#4285F4', fontWeight: 'bold', fontSize: 9 },
  genBtn: { backgroundColor: '#007AFF', padding: 16, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  cBtn: { backgroundColor: '#F3BA2F', padding: 12, borderRadius: 8, width: '31%', alignItems: 'center' },
  balBox: { backgroundColor: '#1E2329', padding: 25, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  balVal: { color: '#F3BA2F', fontSize: 24, fontWeight: 'bold' },
  listArea: { marginTop: 20, paddingHorizontal: 15, paddingBottom: 40 },
  actionBtn: { backgroundColor: '#F3BA2F', padding: 10, borderRadius: 8, width: '48%', alignItems: 'center' },
  actionBtnRed: { backgroundColor: '#222', padding: 10, borderRadius: 8, width: '48%', alignItems: 'center', borderWidth: 1, borderColor: '#444' },
  actionTxt: { color: '#000', fontWeight: 'bold', fontSize: 10 },
  card: { backgroundColor: '#15181D', padding: 10, borderRadius: 8, marginBottom: 5, flexDirection: 'row', alignItems: 'center' },
  grn: { color: '#4CAF50', fontSize: 9, flex: 1 },
  innerCp: { backgroundColor: '#2B3139', padding: 5, borderRadius: 4 },
  innerCpT: { color: '#F3BA2F', fontSize: 8, fontWeight: 'bold' }
});