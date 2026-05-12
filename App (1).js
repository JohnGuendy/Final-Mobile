// ─────────────────────────────────────────────────────────────────────────────
//  CampusBites  ·  Single-file Expo Snack
//  Paste this entire file into App.js at snack.expo.dev
//  Dependencies to add in Snack's dependency panel:
//    @react-navigation/native  @react-navigation/bottom-tabs
//    expo-sensors  expo-haptics
// ─────────────────────────────────────────────────────────────────────────────
import React, {
  createContext, useContext, useReducer,
  useState, useRef, useEffect, useCallback, useMemo,
} from 'react';
import {
  View, Text, SectionList, ScrollView,
  TouchableOpacity, TextInput, StyleSheet,
  Alert, Animated, Modal, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';

// ─────────────────────────────────────────────
// THEME
// ─────────────────────────────────────────────
const C = {
  bg:'#111111', surface:'#1C1C1C', surfaceUp:'#272727', border:'#303030',
  primary:'#F5A623', primaryDk:'#C8841A', accent:'#E84040',
  green:'#4BB870', blue:'#4A8FD4',
  text:'#F0EDE8', textSec:'#A09890', textMut:'#585350',
  overlay:'rgba(0,0,0,0.75)',
};
const R = { sm:8, md:12, lg:18, xl:26, full:999 };
const S = { xs:4, sm:8, md:16, lg:24, xl:32 };

// ─────────────────────────────────────────────
// MENU DATA
// ─────────────────────────────────────────────
const TAG_COLORS = {
  Vegan:      { bg:'#0F2A1A', tx:'#4BB870', bd:'#1E4530' },
  Vegetarian: { bg:'#102012', tx:'#7AC47E', bd:'#1C3820' },
  GF:         { bg:'#231A08', tx:'#D4A543', bd:'#3D2D0A' },
  Spicy:      { bg:'#2A0E0E', tx:'#E85555', bd:'#451818' },
  Healthy:    { bg:'#0A1E2E', tx:'#4A8FD4', bd:'#153050' },
  Popular:    { bg:'#251800', tx:'#F5A623', bd:'#3D2800' },
};

const MENU = [
  { title:'🌅  Breakfast', id:'breakfast', data:[
    { id:'b1', name:'Avocado Toast Stack',  price:8.99,  desc:'Sourdough, smashed avo, poached egg, chili flakes',      emoji:'🥑', rating:4.8, reviews:312, tags:['Vegetarian','Popular'], cal:420, hot:true  },
    { id:'b2', name:'Sunrise Burrito',      price:9.49,  desc:'Scrambled eggs, cheddar, black beans, pico de gallo',    emoji:'🌯', rating:4.6, reviews:198, tags:['Spicy'],              cal:580, hot:false },
    { id:'b3', name:'Blueberry Pancakes',   price:7.99,  desc:'Fluffy stack, fresh blueberries, maple syrup',           emoji:'🥞', rating:4.9, reviews:445, tags:['Vegetarian','Popular'], cal:650, hot:true  },
    { id:'b4', name:'Greek Yogurt Parfait', price:5.49,  desc:'Yogurt, granola, seasonal berries, honey drizzle',       emoji:'🍓', rating:4.5, reviews:87,  tags:['Vegetarian','GF','Healthy'], cal:280, hot:false },
  ]},
  { title:'☀️  Mains', id:'mains', data:[
    { id:'m1', name:'Campus Classic Burger', price:12.99, desc:'Wagyu beef, aged cheddar, pickles, special sauce',      emoji:'🍔', rating:4.9, reviews:892, tags:['Popular'],              cal:780, hot:true  },
    { id:'m2', name:'Thai Basil Noodles',    price:11.49, desc:'Rice noodles, crispy tofu, peanut sauce, fresh herbs',  emoji:'🍜', rating:4.7, reviews:234, tags:['Vegan','Spicy'],        cal:520, hot:false },
    { id:'m3', name:'Grilled Chicken Bowl',  price:13.49, desc:'Quinoa, grilled chicken, roasted veggies, tzatziki',   emoji:'🥗', rating:4.8, reviews:567, tags:['GF','Healthy','Popular'], cal:490, hot:true  },
    { id:'m4', name:'Margherita Pizza Slice',price:4.99,  desc:'Sourdough crust, San Marzano tomato, fresh mozzarella',emoji:'🍕', rating:4.6, reviews:401, tags:['Vegetarian'],           cal:340, hot:false },
    { id:'m5', name:'Spicy Ramen',           price:10.99, desc:'Rich broth, ramen noodles, soft egg, nori, bamboo',    emoji:'🍱', rating:4.8, reviews:312, tags:['Spicy','Popular'],       cal:620, hot:true  },
    { id:'m6', name:'Black Bean Tacos',      price:9.99,  desc:'Corn tortillas, spiced black beans, mango salsa',      emoji:'🌮', rating:4.5, reviews:189, tags:['Vegan','GF'],            cal:410, hot:false },
  ]},
  { title:'🍟  Snacks', id:'snacks', data:[
    { id:'s1', name:'Loaded Fries',        price:5.99, desc:'Crispy fries, cheddar sauce, jalapenos, bacon bits',       emoji:'🍟', rating:4.7, reviews:623, tags:['Spicy','Popular'],  cal:560, hot:true  },
    { id:'s2', name:'Mozzarella Sticks',   price:4.49, desc:'Golden fried, gooey mozzarella, marinara dip',             emoji:'🧀', rating:4.5, reviews:287, tags:['Vegetarian'],       cal:380, hot:false },
    { id:'s3', name:'Buffalo Wings (6pc)', price:8.99, desc:'Crispy wings tossed in house buffalo sauce',               emoji:'🍗', rating:4.8, reviews:445, tags:['Spicy','Popular'],  cal:490, hot:true  },
    { id:'s4', name:'Hummus and Pita',     price:4.99, desc:'Creamy hummus, warm pita, olive oil, paprika',             emoji:'🫓', rating:4.4, reviews:134, tags:['Vegan','Healthy'],  cal:290, hot:false },
    { id:'s5', name:'Fruit Cup',           price:3.49, desc:'Seasonal fresh fruits, honey lime drizzle',                emoji:'🍉', rating:4.3, reviews:98,  tags:['Vegan','GF','Healthy'], cal:120, hot:false },
  ]},
  { title:'🧋  Drinks', id:'drinks', data:[
    { id:'d1', name:'Mango Boba Tea',       price:5.99, desc:'Fresh mango, jasmine tea, tapioca pearls',               emoji:'🧋', rating:4.9, reviews:734, tags:['Vegan','Popular'],  cal:320, hot:true  },
    { id:'d2', name:'Cold Brew Coffee',     price:4.49, desc:'18-hour cold steep, splash of oat milk',                 emoji:'☕', rating:4.7, reviews:512, tags:['Vegan','Popular'],  cal:60,  hot:true  },
    { id:'d3', name:'Green Detox Smoothie', price:6.49, desc:'Spinach, banana, mango, ginger, coconut water',          emoji:'🥤', rating:4.5, reviews:167, tags:['Vegan','GF','Healthy'], cal:220, hot:false },
    { id:'d4', name:'Strawberry Lemonade',  price:3.99, desc:'Fresh lemons, muddled strawberries, soda',               emoji:'🍋', rating:4.6, reviews:289, tags:['Vegan','GF'],        cal:160, hot:false },
    { id:'d5', name:'Matcha Latte',         price:5.49, desc:'Ceremonial grade matcha, steamed oat milk',              emoji:'🍵', rating:4.8, reviews:398, tags:['Vegan','Popular'],  cal:180, hot:true  },
  ]},
  { title:'🍰  Desserts', id:'desserts', data:[
    { id:'de1', name:'Warm Cookie Skillet', price:6.99, desc:'Giant choc chip cookie, vanilla ice cream',              emoji:'🍪', rating:4.9, reviews:612, tags:['Vegetarian','Popular'], cal:720, hot:true  },
    { id:'de2', name:'Mango Sorbet',        price:4.49, desc:'Three scoops of house-made mango sorbet',                emoji:'🍧', rating:4.7, reviews:223, tags:['Vegan','GF'],          cal:180, hot:false },
    { id:'de3', name:'NY Cheesecake Slice', price:5.99, desc:'Classic baked cheesecake, berry compote',                emoji:'🍰', rating:4.8, reviews:387, tags:['Vegetarian','Popular'], cal:490, hot:true  },
  ]},
];
const ALL_ITEMS = MENU.flatMap(s => s.data);

// ─────────────────────────────────────────────
// SEED MEETUPS
// ─────────────────────────────────────────────
const SEED_MEETUPS = [
  { id:'mu1', host:'Alex T.',   avatar:'🧑', spot:'Main Dining Hall', time:'12:30 PM', note:'Study group lunch, CS majors welcome!', seats:4, joined:['Alex T.'], ts:Date.now()-3600000 },
  { id:'mu2', host:'Priya S.',  avatar:'👩', spot:'Courtyard Tables',  time:'1:00 PM',  note:'Anyone want to grab lunch between classes?', seats:3, joined:['Priya S.'], ts:Date.now()-1800000 },
  { id:'mu3', host:'Marcus L.', avatar:'🧑', spot:'Library Cafe',      time:'6:00 PM',  note:'Dinner and group project brainstorm', seats:5, joined:['Marcus L.','Jamie R.'], ts:Date.now()-900000 },
];

// ─────────────────────────────────────────────
// ORDER CONTEXT
// ─────────────────────────────────────────────
const OrderCtx = createContext(null);

function orderReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const ex = state.items.find(i => i.id === action.item.id);
      if (ex) return { ...state, items: state.items.map(i => i.id===action.item.id ? { ...i, qty:i.qty+1 } : i) };
      return { ...state, items:[...state.items, { ...action.item, qty:1, note:'' }] };
    }
    case 'REMOVE':  return { ...state, items:state.items.filter(i => i.id!==action.id) };
    case 'DEC': {
      const it = state.items.find(i => i.id===action.id);
      if (!it) return state;
      if (it.qty===1) return { ...state, items:state.items.filter(i => i.id!==action.id) };
      return { ...state, items:state.items.map(i => i.id===action.id ? { ...i, qty:i.qty-1 } : i) };
    }
    case 'NOTE':    return { ...state, items:state.items.map(i => i.id===action.id ? { ...i, note:action.note } : i) };
    case 'PROMO':   return { ...state, promoApplied:true, promoDiscount:action.discount, promoCode:action.code };
    case 'RMPROMO': return { ...state, promoApplied:false, promoDiscount:0, promoCode:'' };
    case 'CLEAR':   return { items:[], promoApplied:false, promoDiscount:0, promoCode:'' };
    default:        return state;
  }
}

function OrderProvider({ children }) {
  const [state,     dispatch]    = useReducer(orderReducer, { items:[], promoApplied:false, promoDiscount:0, promoCode:'' });
  const [favorites, setFavorites] = useState([]);
  const [history,   setHistory]   = useState([]);
  const [reviews,   setReviews]   = useState([]);
  const [meetups,   setMeetups]   = useState(SEED_MEETUPS);

  const subtotal  = state.items.reduce((s,i) => s+i.price*i.qty, 0);
  const tax       = subtotal * 0.0875;
  const discount  = state.promoApplied ? subtotal*state.promoDiscount : 0;
  const total     = subtotal + tax - discount;
  const itemCount = state.items.reduce((s,i) => s+i.qty, 0);

  const addItem    = item      => dispatch({ type:'ADD',    item });
  const removeItem = id        => dispatch({ type:'REMOVE', id   });
  const decItem    = id        => dispatch({ type:'DEC',    id   });
  const setNote    = (id,note) => dispatch({ type:'NOTE',   id, note });
  const clearOrder = ()        => dispatch({ type:'CLEAR' });
  const removePromo= ()        => dispatch({ type:'RMPROMO' });

  const applyPromo = code => {
    const map = { CAMPUS10:0.10, SAVE20:0.20, NEWBIE:0.15 };
    const k = code.toUpperCase().trim();
    if (map[k]) { dispatch({ type:'PROMO', discount:map[k], code:k }); return true; }
    return false;
  };

  const toggleFav = id => setFavorites(f => f.includes(id) ? f.filter(x=>x!==id) : [...f,id]);
  const isFav     = id => favorites.includes(id);

  const placeOrder = () => {
    if (!state.items.length) return false;
    setHistory(h => [{ id:Date.now(), items:[...state.items], total, ts:new Date() }, ...h]);
    dispatch({ type:'CLEAR' });
    return true;
  };

  const submitReview = (itemId, stars, text) => {
    setReviews(r => {
      const idx = r.findIndex(x => x.itemId===itemId);
      const entry = { itemId, stars, text:text.trim(), ts:new Date() };
      if (idx>=0) { const next=[...r]; next[idx]=entry; return next; }
      return [...r, entry];
    });
  };
  const getReview = itemId => reviews.find(r => r.itemId===itemId) || null;

  const createMeetup = (spot, time, note, seats, host) => {
    setMeetups(m => [{ id:'mu'+Date.now(), host, avatar:'🙋', spot, time, note, seats:parseInt(seats)||4, joined:[host], ts:Date.now() }, ...m]);
  };
  const joinMeetup = (id, name) => setMeetups(m => m.map(mu => {
    if (mu.id!==id || mu.joined.includes(name) || mu.joined.length>=mu.seats) return mu;
    return { ...mu, joined:[...mu.joined, name] };
  }));
  const leaveMeetup  = (id, name) => setMeetups(m => m.map(mu => mu.id===id ? { ...mu, joined:mu.joined.filter(n=>n!==name) } : mu).filter(mu=>mu.joined.length>0));
  const deleteMeetup = id => setMeetups(m => m.filter(mu=>mu.id!==id));

  return (
    <OrderCtx.Provider value={{
      items:state.items, subtotal, tax, discount, total, itemCount,
      promoApplied:state.promoApplied, promoCode:state.promoCode, promoDiscount:state.promoDiscount,
      favorites, history, reviews, meetups,
      addItem, removeItem, decItem, setNote, clearOrder, applyPromo, removePromo,
      toggleFav, isFav, placeOrder, submitReview, getReview,
      createMeetup, joinMeetup, leaveMeetup, deleteMeetup,
    }}>
      {children}
    </OrderCtx.Provider>
  );
}
const useOrder = () => useContext(OrderCtx);

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function getMealBanner() {
  const h = new Date().getHours();
  if (h>=6  && h<11) return { label:'Good Morning!',    sub:'Breakfast served until 11am', emoji:'🌅', color:'#D4891C' };
  if (h>=11 && h<15) return { label:'Lunchtime!',       sub:'Hot mains available now',     emoji:'🌤', color:'#4BB870' };
  if (h>=15 && h<18) return { label:'Afternoon Snacks', sub:'Beat the 3pm slump',          emoji:'🍟', color:'#4A8FD4' };
  if (h>=18 && h<22) return { label:'Dinner Time',      sub:'Full menu available',         emoji:'🌙', color:'#9B59B6' };
  return                     { label:'Late Night Bites', sub:'Night owl specials active',  emoji:'🦉', color:'#E84040' };
}

// ─────────────────────────────────────────────
// SHARED SMALL COMPONENTS
// ─────────────────────────────────────────────
function CategoryHeader({ title, count }) {
  return (
    <View style={cs.catRow}>
      <View style={cs.catLine} />
      <View style={cs.catLbl}>
        <Text style={cs.catTitle}>{title}</Text>
        {count!==undefined && <View style={cs.catBadge}><Text style={cs.catBadgeTx}>{count}</Text></View>}
      </View>
      <View style={cs.catLine} />
    </View>
  );
}

function MealBanner() {
  const info = useMemo(() => getMealBanner(), []);
  return (
    <View style={[cs.banner,{ borderColor:info.color+'55' }]}>
      <Text style={cs.bannerEmoji}>{info.emoji}</Text>
      <View>
        <Text style={[cs.bannerLabel,{ color:info.color }]}>{info.label}</Text>
        <Text style={cs.bannerSub}>{info.sub}</Text>
      </View>
    </View>
  );
}

function Tag({ label }) {
  const col = TAG_COLORS[label] || { bg:C.surfaceUp, tx:C.textSec, bd:C.border };
  return (
    <View style={[cs.tag,{ backgroundColor:col.bg, borderColor:col.bd }]}>
      <Text style={[cs.tagTx,{ color:col.tx }]}>{label}</Text>
    </View>
  );
}

function StarRow({ rating, size=12, interactive=false, onRate=null }) {
  return (
    <View style={{ flexDirection:'row', gap:2 }}>
      {[1,2,3,4,5].map(i => (
        <TouchableOpacity key={i} onPress={() => interactive && onRate && onRate(i)} disabled={!interactive} activeOpacity={0.7}>
          <Ionicons name={i<=Math.round(rating)?'star':'star-outline'} size={size} color={i<=Math.round(rating)?C.primary:C.textMut} />
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─────────────────────────────────────────────
// REVIEW MODAL
// ─────────────────────────────────────────────
function ReviewModal({ item, visible, onClose }) {
  const { submitReview, getReview } = useOrder();
  const existing = item ? getReview(item.id) : null;
  const [stars, setStars] = useState(0);
  const [text,  setText]  = useState('');
  const sc = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (visible && item) {
      const r = getReview(item.id);
      setStars(r?.stars || 0);
      setText(r?.text  || '');
      Animated.spring(sc, { toValue:1, useNativeDriver:true, speed:14, bounciness:10 }).start();
    } else {
      sc.setValue(0.85);
    }
  }, [visible]);

  const handleSubmit = () => {
    if (!stars) { Alert.alert('Rate it!','Please select at least 1 star.'); return; }
    submitReview(item.id, stars, text);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch(_) {}
    onClose();
  };

  if (!item) return null;
  const LABELS = ['','Awful','Poor','Okay','Good','Amazing!'];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':'height'} style={cs.modalBg}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <Animated.View style={[cs.reviewCard,{ transform:[{scale:sc}] }]}>
          <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:S.md }}>
            <Text style={cs.reviewTitle}>Leave a Review</Text>
            <TouchableOpacity onPress={onClose}><Ionicons name="close" size={20} color={C.textMut}/></TouchableOpacity>
          </View>

          <View style={cs.reviewItemRow}>
            <Text style={{ fontSize:30 }}>{item.emoji}</Text>
            <View style={{ flex:1, marginLeft:S.sm }}>
              <Text style={{ color:C.text, fontWeight:'700', fontSize:15 }}>{item.name}</Text>
              <Text style={{ color:C.textSec, fontSize:12, marginTop:2 }}>{item.desc}</Text>
            </View>
          </View>

          <Text style={cs.reviewSubhdr}>Your Rating</Text>
          <View style={{ marginBottom:S.md }}>
            <StarRow rating={stars} size={32} interactive onRate={setStars} />
            {stars>0 && <Text style={{ color:C.primary, fontSize:12, marginTop:6, fontWeight:'600' }}>{LABELS[stars]}</Text>}
          </View>

          <Text style={cs.reviewSubhdr}>Comments (optional)</Text>
          <TextInput
            style={cs.reviewInput}
            placeholder="What did you think?"
            placeholderTextColor={C.textMut}
            value={text} onChangeText={setText} multiline maxLength={200}
          />
          <Text style={{ color:C.textMut, fontSize:11, textAlign:'right', marginBottom:S.md }}>{text.length}/200</Text>

          <TouchableOpacity onPress={handleSubmit} style={cs.reviewSubmitBtn} activeOpacity={0.85}>
            <Ionicons name="checkmark-circle" size={18} color={C.bg}/>
            <Text style={cs.reviewSubmitTx}>{existing?'Update Review':'Submit Review'}</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// FOOD CARD
// ─────────────────────────────────────────────
function FoodCard({ item }) {
  const { addItem, toggleFav, isFav, items, getReview } = useOrder();
  const scale   = useRef(new Animated.Value(1)).current;
  const glow    = useRef(new Animated.Value(0)).current;
  const heartSc = useRef(new Animated.Value(1)).current;
  const [reviewVisible, setReviewVisible] = useState(false);

  const inCart   = items.find(i => i.id===item.id)?.qty ?? 0;
  const faved    = isFav(item.id);
  const myReview = getReview(item.id);

  const handleAdd = useCallback(() => {
    addItem(item);
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch(_) {}
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue:0.91, useNativeDriver:true, speed:40, bounciness:0 }),
        Animated.timing(glow,  { toValue:1, duration:90, useNativeDriver:false }),
      ]),
      Animated.spring(scale, { toValue:1.07, useNativeDriver:true, speed:20, bounciness:8 }),
      Animated.parallel([
        Animated.spring(scale, { toValue:1, useNativeDriver:true, speed:14, bounciness:4 }),
        Animated.timing(glow,  { toValue:0, duration:280, useNativeDriver:false }),
      ]),
    ]).start();
  }, [addItem, item]);

  const handleFav = useCallback(() => {
    toggleFav(item.id);
    Animated.sequence([
      Animated.spring(heartSc, { toValue:1.45, useNativeDriver:true, speed:30 }),
      Animated.spring(heartSc, { toValue:1,    useNativeDriver:true, speed:18, bounciness:14 }),
    ]).start();
  }, [toggleFav, item.id]);

  const btnBorder = glow.interpolate({ inputRange:[0,1], outputRange:[C.border,C.primary] });
  const btnBg     = glow.interpolate({ inputRange:[0,1], outputRange:[C.surfaceUp,C.primaryDk] });

  return (
    <View style={cs.card}>
      <View style={cs.cardTop}>
        <View style={cs.emojiBox}><Text style={cs.cardEmoji}>{item.emoji}</Text></View>
        <View style={cs.cardBadges}>
          {item.hot && <View style={cs.hotBadge}><Text style={cs.hotTx}>Fire Hot</Text></View>}
          <Animated.View style={{ transform:[{scale:heartSc}] }}>
            <TouchableOpacity onPress={handleFav} style={cs.heartBtn} activeOpacity={0.7}>
              <Ionicons name={faved?'heart':'heart-outline'} size={18} color={faved?C.accent:C.textMut}/>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>

      <Text style={cs.cardName}>{item.name}</Text>
      <Text style={cs.cardDesc} numberOfLines={2}>{item.desc}</Text>

      <View style={cs.tagsRow}>
        {item.tags.slice(0,3).map(t => <Tag key={t} label={t}/>)}
      </View>

      <View style={cs.metaRow}>
        <View style={{ flexDirection:'row', alignItems:'center', gap:4 }}>
          <StarRow rating={myReview ? myReview.stars : item.rating} size={11}/>
          <Text style={cs.starTx}>{myReview ? myReview.stars.toFixed(1) : item.rating}</Text>
          <Text style={cs.revTx}>({item.reviews})</Text>
          {myReview && <Text style={{ color:C.green, fontSize:10, fontWeight:'700' }}>  You rated</Text>}
        </View>
        <Text style={cs.calTx}>{item.cal} cal</Text>
      </View>

      <View style={cs.cardBottom}>
        <View>
          <Text style={cs.price}>${item.price.toFixed(2)}</Text>
          {inCart>0 && <Text style={cs.inCart}>x{inCart} in cart</Text>}
        </View>
        <View style={{ flexDirection:'row', gap:S.sm, alignItems:'center' }}>
          <TouchableOpacity onPress={() => setReviewVisible(true)} style={cs.reviewIconBtn} activeOpacity={0.7}>
            <Ionicons name={myReview?'star':'star-outline'} size={15} color={myReview?C.primary:C.textMut}/>
          </TouchableOpacity>
          <Animated.View style={{ transform:[{scale}] }}>
            <Animated.View style={[cs.addBtnWrap,{ borderColor:btnBorder, backgroundColor:btnBg }]}>
              <TouchableOpacity onPress={handleAdd} style={cs.addBtn} activeOpacity={0.85}>
                <Ionicons name="add" size={16} color={C.text}/>
                <Text style={cs.addBtnTx}>{inCart>0?'Add More':'Add'}</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>
        </View>
      </View>

      <ReviewModal item={item} visible={reviewVisible} onClose={() => setReviewVisible(false)}/>
    </View>
  );
}

// ─────────────────────────────────────────────
// ORDER ITEM ROW
// ─────────────────────────────────────────────
function OrderItemRow({ item }) {
  const { removeItem, decItem, addItem, setNote } = useOrder();
  const [showNote, setShowNote] = useState(false);
  const [draft,    setDraft]    = useState(item.note||'');
  const slideH = useRef(new Animated.Value(0)).current;

  const toggleNote = () => {
    if (!showNote) {
      setShowNote(true);
      Animated.spring(slideH, { toValue:70, useNativeDriver:false, speed:20, bounciness:5 }).start();
    } else {
      Animated.timing(slideH, { toValue:0, duration:160, useNativeDriver:false }).start(() => setShowNote(false));
    }
  };

  return (
    <View style={cs.oi}>
      <View style={cs.oiTop}>
        <View style={cs.oiEmoji}><Text style={{ fontSize:20 }}>{item.emoji}</Text></View>
        <View style={{ flex:1 }}>
          <Text style={cs.oiName} numberOfLines={1}>{item.name}</Text>
          <Text style={cs.oiUnit}>${item.price.toFixed(2)} each</Text>
          {item.note ? <Text style={cs.oiNote} numberOfLines={1}>Note: {item.note}</Text> : null}
        </View>
        <View style={{ alignItems:'flex-end', gap:S.xs }}>
          <View style={cs.qtyRow}>
            <TouchableOpacity onPress={() => decItem(item.id)}  style={cs.qtyBtn}><Ionicons name="remove" size={13} color={C.text}/></TouchableOpacity>
            <Text style={cs.qtyTx}>{item.qty}</Text>
            <TouchableOpacity onPress={() => addItem(item)} style={[cs.qtyBtn,cs.qtyBtnAdd]}><Ionicons name="add" size={13} color={C.bg}/></TouchableOpacity>
          </View>
          <Text style={cs.lineTotal}>${(item.price*item.qty).toFixed(2)}</Text>
        </View>
      </View>
      <View style={cs.oiActions}>
        <TouchableOpacity onPress={toggleNote} style={cs.oiAction} activeOpacity={0.7}>
          <Ionicons name={showNote?'chatbubble':'chatbubble-outline'} size={12} color={C.textMut}/>
          <Text style={cs.oiActionTx}>{item.note?'Edit note':'Add note'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => removeItem(item.id)} style={cs.oiAction} activeOpacity={0.7}>
          <Ionicons name="trash-outline" size={12} color={C.accent}/>
          <Text style={[cs.oiActionTx,{color:C.accent}]}>Remove</Text>
        </TouchableOpacity>
      </View>
      {showNote && (
        <Animated.View style={{ maxHeight:slideH, overflow:'hidden' }}>
          <View style={cs.noteWrap}>
            <TextInput
              style={cs.noteInput} placeholder="Any special requests?" placeholderTextColor={C.textMut}
              value={draft} onChangeText={setDraft} multiline maxLength={100}
            />
            <TouchableOpacity onPress={() => { setNote(item.id,draft); toggleNote(); }} style={cs.savNoteBtn}>
              <Text style={cs.savNoteTx}>Save</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────
// CONFETTI + SUCCESS MODAL
// ─────────────────────────────────────────────
const CONFETTI_COLS = [C.primary,C.accent,C.green,C.blue,'#FF69B4','#FFD700'];

function Confetti({ delay, x, color }) {
  const y   = useRef(new Animated.Value(-10)).current;
  const op  = useRef(new Animated.Value(0)).current;
  const rot = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(op,  { toValue:1,   duration:80,   useNativeDriver:true }),
        Animated.timing(y,   { toValue:620, duration:1700, useNativeDriver:true }),
        Animated.timing(rot, { toValue:6,   duration:1700, useNativeDriver:true }),
      ]),
      Animated.timing(op, { toValue:0, duration:180, useNativeDriver:true }),
    ]).start();
  }, []);
  const spin = rot.interpolate({ inputRange:[0,6], outputRange:['0deg','2160deg'] });
  return <Animated.View style={{ position:'absolute', left:x, top:0, width:9, height:9, borderRadius:2, backgroundColor:color, opacity:op, transform:[{translateY:y},{rotate:spin}] }}/>;
}

function SuccessModal({ visible, total, orderedItems, onClose }) {
  const sc = useRef(new Animated.Value(0.4)).current;
  const [reviewTarget,  setReviewTarget]  = useState(null);
  const [reviewVisible, setReviewVisible] = useState(false);
  const pieces = useMemo(() =>
    Array.from({length:22},(_,i) => ({ x:Math.random()*340, delay:Math.random()*350, color:CONFETTI_COLS[i%CONFETTI_COLS.length] })),
    [visible]
  );

  useEffect(() => {
    if (visible) {
      Animated.spring(sc, { toValue:1, useNativeDriver:true, speed:11, bounciness:15 }).start();
      try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch(_) {}
    } else sc.setValue(0.4);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={cs.modalBg}>
        {visible && pieces.map((p,i) => <Confetti key={i} x={p.x} delay={p.delay} color={p.color}/>)}
        <Animated.View style={[cs.successCard,{ transform:[{scale:sc}] }]}>
          <Text style={{ fontSize:52, marginBottom:8 }}>🎉</Text>
          <Text style={cs.sucTitle}>Order Placed!</Text>
          <Text style={cs.sucSub}>Your food is being prepared</Text>
          <View style={cs.sucDivider}/>
          <Text style={cs.sucTotalLbl}>Total Charged</Text>
          <Text style={cs.sucTotalVal}>${total.toFixed(2)}</Text>
          <View style={{ flexDirection:'row', alignItems:'center', gap:6, marginBottom:14 }}>
            <Ionicons name="time-outline" size={15} color={C.primary}/>
            <Text style={{ color:C.textSec, fontSize:13 }}>Estimated: 15-25 min</Text>
          </View>
          {orderedItems && orderedItems.length>0 && (
            <View style={{ width:'100%', marginBottom:14 }}>
              <Text style={{ color:C.textSec, fontSize:12, marginBottom:8, textAlign:'center' }}>Rate your items:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {orderedItems.map(it => (
                  <TouchableOpacity key={it.id}
                    onPress={() => { setReviewTarget(it); setReviewVisible(true); }}
                    style={{ alignItems:'center', marginRight:10, backgroundColor:C.surfaceUp, borderRadius:R.md, padding:S.sm, borderWidth:1, borderColor:C.border, width:68 }}>
                    <Text style={{ fontSize:22 }}>{it.emoji}</Text>
                    <Text style={{ color:C.textSec, fontSize:9, marginTop:3, textAlign:'center' }} numberOfLines={2}>{it.name}</Text>
                    <Ionicons name="star-outline" size={13} color={C.primary} style={{ marginTop:4 }}/>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
          <TouchableOpacity onPress={onClose} style={cs.sucBtn} activeOpacity={0.85}>
            <Text style={cs.sucBtnTx}>Done</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
      {reviewTarget && <ReviewModal item={reviewTarget} visible={reviewVisible} onClose={() => setReviewVisible(false)}/>}
    </Modal>
  );
}

// ─────────────────────────────────────────────
// MENU SCREEN
// ─────────────────────────────────────────────
const SHAKE_THRESH = 1.75;
const SHAKE_CD     = 1500;
const FILTERS      = ['All','Popular','Vegan','GF','Spicy','Healthy'];

function MenuScreen() {
  const { clearOrder } = useOrder();
  const [search,       setSearch]    = useState('');
  const [searchActive, setSearchAct] = useState(false);
  const [activeFilter, setFilter]    = useState('All');
  const lastShake = useRef(0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(({ x,y,z }) => {
      const mag = Math.sqrt(x*x+y*y+z*z);
      const now = Date.now();
      if (mag>SHAKE_THRESH && now-lastShake.current>SHAKE_CD) {
        lastShake.current = now;
        clearOrder();
        try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); } catch(_) {}
        Alert.alert('Order Cleared!', 'Shake detected — cart cleared!');
      }
    });
    return () => sub.remove();
  }, [clearOrder]);

  const sections = useMemo(() => MENU.map(sec => ({
    ...sec,
    data: sec.data.filter(item => {
      const matchS = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.desc.toLowerCase().includes(search.toLowerCase());
      const matchF = activeFilter==='All' || (activeFilter==='Popular'&&item.hot) || item.tags.includes(activeFilter);
      return matchS && matchF;
    }),
  })).filter(s => s.data.length>0), [search, activeFilter]);

  const renderItem   = useCallback(({ item }) => <FoodCard item={item}/>, []);
  const renderHeader = useCallback(({ section }) => <CategoryHeader title={section.title} count={section.data.length}/>, []);
  const keyEx        = useCallback(item => item.id, []);

  return (
    <View style={cs.screen}>
      <View style={cs.hdr}>
        <View>
          <Text style={cs.hdrTitle}>CampusBites</Text>
          <Text style={cs.hdrSub}>Mahwah Campus</Text>
        </View>
        <TouchableOpacity onPress={() => { setSearchAct(v=>!v); setSearch(''); }} style={cs.iconBtn}>
          <Ionicons name={searchActive?'close':'search'} size={20} color={C.text}/>
        </TouchableOpacity>
      </View>

      {searchActive && (
        <View style={cs.searchBar}>
          <Ionicons name="search" size={15} color={C.textMut}/>
          <TextInput style={cs.searchInput} placeholder="Search menu..." placeholderTextColor={C.textMut} value={search} onChangeText={setSearch} autoFocus/>
          {search.length>0 && <TouchableOpacity onPress={()=>setSearch('')}><Ionicons name="close-circle" size={15} color={C.textMut}/></TouchableOpacity>}
        </View>
      )}

      <MealBanner/>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={cs.filterRow} style={cs.filterScroll}>
        {FILTERS.map(f => (
          <TouchableOpacity key={f} onPress={()=>setFilter(f)} style={[cs.chip, activeFilter===f&&cs.chipActive]} activeOpacity={0.75}>
            <Text style={[cs.chipTx, activeFilter===f&&cs.chipTxActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={cs.shakeHint}>
        <Ionicons name="phone-portrait-outline" size={11} color={C.textMut}/>
        <Text style={cs.shakeHintTx}>Shake to clear cart  |  tap star icon to review an item</Text>
      </View>

      {sections.length===0
        ? <View style={cs.empty}><Text style={{fontSize:48,marginBottom:12}}>🔍</Text><Text style={cs.emptyTitle}>No items found</Text><Text style={cs.emptySub}>Try a different search or filter</Text></View>
        : <SectionList sections={sections} keyExtractor={keyEx} renderItem={renderItem} renderSectionHeader={renderHeader}
            stickySectionHeadersEnabled={false} showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom:100, paddingTop:4 }}/>
      }
    </View>
  );
}

// ─────────────────────────────────────────────
// ORDER SCREEN
// ─────────────────────────────────────────────
function OrderScreen() {
  const {
    items, subtotal, tax, discount, total, itemCount,
    promoApplied, promoCode, promoDiscount,
    clearOrder, applyPromo, removePromo, placeOrder,
  } = useOrder();
  const [promoInput,  setPromoInput]  = useState('');
  const [promoError,  setPromoError]  = useState('');
  const [showPromo,   setShowPromo]   = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastTotal,   setLastTotal]   = useState(0);
  const [lastItems,   setLastItems]   = useState([]);
  const totalSc = useRef(new Animated.Value(1)).current;

  const flashTotal = () => Animated.sequence([
    Animated.timing(totalSc, { toValue:1.12, duration:110, useNativeDriver:true }),
    Animated.spring(totalSc, { toValue:1,    useNativeDriver:true, speed:22 }),
  ]).start();

  const handlePromo = () => {
    const ok = applyPromo(promoInput);
    if (ok) { setPromoError(''); setPromoInput(''); setShowPromo(false); flashTotal(); try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch(_) {} }
    else    { setPromoError('Invalid. Try CAMPUS10, SAVE20, or NEWBIE'); try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); } catch(_) {} }
  };

  const handlePlace = () => Alert.alert('Confirm Order',`Place order for $${total.toFixed(2)}?`,[
    { text:'Cancel', style:'cancel' },
    { text:'Place Order', onPress:() => { setLastTotal(total); setLastItems([...items]); placeOrder(); setShowSuccess(true); } },
  ]);

  const handleClear = () => Alert.alert('Clear Cart','Remove all items?',[
    { text:'Cancel', style:'cancel' },
    { text:'Clear',  style:'destructive', onPress:clearOrder },
  ]);

  if (items.length===0) return (
    <View style={cs.screen}>
      <View style={cs.hdr}><Text style={cs.hdrTitle}>My Order</Text></View>
      <View style={cs.empty}>
        <Text style={{fontSize:60,marginBottom:12}}>🛒</Text>
        <Text style={cs.emptyTitle}>Your cart is empty</Text>
        <Text style={cs.emptySub}>Browse the Menu tab to add items!</Text>
        <View style={{marginTop:20,gap:8}}>
          <Text style={cs.hint}>Shake phone to instantly clear cart</Text>
          <Text style={cs.hint}>Try promo codes at checkout</Text>
          <Text style={cs.hint}>Heart items to save as favorites</Text>
        </View>
      </View>
      <SuccessModal visible={showSuccess} total={lastTotal} orderedItems={lastItems} onClose={()=>setShowSuccess(false)}/>
    </View>
  );

  return (
    <View style={cs.screen}>
      <View style={cs.hdr}>
        <Text style={cs.hdrTitle}>My Order</Text>
        <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
          <View style={cs.cntBadge}><Text style={cs.cntBadgeTx}>{itemCount} items</Text></View>
          <TouchableOpacity onPress={handleClear} style={cs.iconBtn}><Ionicons name="trash-outline" size={18} color={C.accent}/></TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{padding:S.md,paddingBottom:40}}>
        {items.map(it => <OrderItemRow key={it.id} item={it}/>)}

        <View style={{marginBottom:S.md}}>
          {promoApplied ? (
            <View style={cs.promoApplied}>
              <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
                <Ionicons name="pricetag" size={15} color={C.green}/>
                <Text style={{color:C.green,fontWeight:'800',fontSize:14,letterSpacing:1}}>{promoCode}</Text>
                <Text style={{color:C.green,fontSize:12}}>-{(promoDiscount*100).toFixed(0)}% off</Text>
              </View>
              <TouchableOpacity onPress={removePromo}><Ionicons name="close-circle" size={17} color={C.textMut}/></TouchableOpacity>
            </View>
          ) : showPromo ? (
            <View>
              <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
                <TextInput style={cs.promoInput} placeholder="Enter promo code" placeholderTextColor={C.textMut}
                  value={promoInput} onChangeText={t=>{setPromoInput(t);setPromoError('');}} autoCapitalize="characters" returnKeyType="done" onSubmitEditing={handlePromo}/>
                <TouchableOpacity onPress={handlePromo} style={cs.promoApplyBtn}><Text style={{color:C.bg,fontWeight:'800',fontSize:14}}>Apply</Text></TouchableOpacity>
                <TouchableOpacity onPress={()=>{setShowPromo(false);setPromoError('');setPromoInput('');}}><Ionicons name="close" size={19} color={C.textMut}/></TouchableOpacity>
              </View>
              {promoError ? <Text style={{color:C.accent,fontSize:12,marginTop:4}}>{promoError}</Text> : null}
              <Text style={{color:C.textMut,fontSize:11,marginTop:4,fontStyle:'italic'}}>Codes: CAMPUS10 · SAVE20 · NEWBIE</Text>
            </View>
          ) : (
            <TouchableOpacity onPress={()=>setShowPromo(true)} style={{flexDirection:'row',alignItems:'center',gap:6,padding:S.sm}} activeOpacity={0.7}>
              <Ionicons name="pricetag-outline" size={14} color={C.primary}/>
              <Text style={{color:C.primary,fontSize:14,fontWeight:'600'}}>Add promo code</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={cs.summary}>
          <Text style={cs.summaryHdr}>Order Summary</Text>
          <View style={cs.sumRow}><Text style={cs.sumLbl}>Subtotal</Text><Text style={cs.sumVal}>${subtotal.toFixed(2)}</Text></View>
          {discount>0 && <View style={cs.sumRow}><Text style={[cs.sumLbl,{color:C.green}]}>Promo Discount</Text><Text style={[cs.sumVal,{color:C.green}]}>-${discount.toFixed(2)}</Text></View>}
          <View style={cs.sumRow}><Text style={cs.sumLbl}>Tax (8.75%)</Text><Text style={cs.sumVal}>${tax.toFixed(2)}</Text></View>
          <View style={cs.sumRow}><Text style={cs.sumLbl}>Delivery</Text><Text style={[cs.sumVal,{color:C.green}]}>FREE</Text></View>
          <View style={cs.sumDivider}/>
          <View style={cs.sumRow}>
            <Text style={cs.totalLbl}>Total</Text>
            <Animated.Text style={[cs.totalVal,{transform:[{scale:totalSc}]}]}>${total.toFixed(2)}</Animated.Text>
          </View>
        </View>

        <View style={cs.etaCard}>
          <Ionicons name="bicycle-outline" size={19} color={C.primary}/>
          <View><Text style={{color:C.text,fontWeight:'700',fontSize:13}}>Estimated Delivery</Text><Text style={{color:C.textSec,fontSize:12,marginTop:2}}>15-25 minutes · Campus Dining Hall</Text></View>
        </View>

        <TouchableOpacity onPress={handlePlace} style={cs.placeBtn} activeOpacity={0.9}>
          <Text style={cs.placeBtnTx}>Place Order  ${total.toFixed(2)}</Text>
          <Ionicons name="arrow-forward" size={19} color={C.bg}/>
        </TouchableOpacity>
      </ScrollView>

      <SuccessModal visible={showSuccess} total={lastTotal} orderedItems={lastItems} onClose={()=>setShowSuccess(false)}/>
    </View>
  );
}

// ─────────────────────────────────────────────
// FAVORITES SCREEN
// ─────────────────────────────────────────────
function FavoritesScreen() {
  const { favorites, history, reviews } = useOrder();
  const [reviewTarget,  setReviewTarget]  = useState(null);
  const [reviewVisible, setReviewVisible] = useState(false);
  const favItems = ALL_ITEMS.filter(i => favorites.includes(i.id));
  const orderedIds    = [...new Set(history.flatMap(o => o.items.map(i=>i.id)))];
  const pendingItems  = ALL_ITEMS.filter(i => orderedIds.includes(i.id) && !reviews.find(r=>r.itemId===i.id));

  return (
    <View style={cs.screen}>
      <View style={cs.hdr}>
        <Text style={cs.hdrTitle}>Favorites</Text>
        <View style={cs.heartIconWrap}><Ionicons name="heart" size={18} color={C.accent}/></View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:100}}>

        {pendingItems.length>0 && (
          <View style={cs.pendingSection}>
            <Text style={cs.pendingTitle}>Rate Your Recent Orders</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:S.sm,paddingHorizontal:S.md}}>
              {pendingItems.map(item => (
                <TouchableOpacity key={item.id} onPress={() => { setReviewTarget(item); setReviewVisible(true); }}
                  style={cs.pendingCard} activeOpacity={0.8}>
                  <Text style={{fontSize:26,marginBottom:4}}>{item.emoji}</Text>
                  <Text style={{color:C.text,fontSize:10,fontWeight:'700',textAlign:'center'}} numberOfLines={2}>{item.name}</Text>
                  <View style={{flexDirection:'row',alignItems:'center',gap:3,marginTop:5}}>
                    <Ionicons name="star-outline" size={12} color={C.primary}/>
                    <Text style={{color:C.primary,fontSize:10,fontWeight:'700'}}>Rate</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {reviews.length>0 && (
          <View style={{paddingHorizontal:S.md,marginBottom:S.md}}>
            <Text style={cs.secLbl}>My Reviews ({reviews.length})</Text>
            {reviews.map(rev => {
              const item = ALL_ITEMS.find(i=>i.id===rev.itemId);
              if (!item) return null;
              return (
                <View key={rev.itemId} style={cs.reviewCard2}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:S.sm,marginBottom:6}}>
                    <Text style={{fontSize:22}}>{item.emoji}</Text>
                    <View style={{flex:1}}>
                      <Text style={{color:C.text,fontWeight:'700',fontSize:13}}>{item.name}</Text>
                      <StarRow rating={rev.stars} size={12}/>
                    </View>
                    <TouchableOpacity onPress={() => { setReviewTarget(item); setReviewVisible(true); }} style={cs.editRevBtn}>
                      <Text style={{color:C.primary,fontSize:11,fontWeight:'700'}}>Edit</Text>
                    </TouchableOpacity>
                  </View>
                  {rev.text ? <Text style={{color:C.textSec,fontSize:12,lineHeight:17}}>{rev.text}</Text> : null}
                  <Text style={{color:C.textMut,fontSize:10,marginTop:4}}>{rev.ts.toLocaleDateString()}</Text>
                </View>
              );
            })}
          </View>
        )}

        {favItems.length===0
          ? <View style={[cs.empty,{marginTop:20}]}>
              <Text style={{fontSize:56,marginBottom:12}}>🤍</Text>
              <Text style={cs.emptyTitle}>No favorites yet</Text>
              <Text style={cs.emptySub}>Tap the heart on any menu item to save it here!</Text>
            </View>
          : <>
              <Text style={[cs.secLbl,{paddingHorizontal:S.md}]}>Saved Items ({favItems.length})</Text>
              {favItems.map(item => <FoodCard key={item.id} item={item}/>)}
            </>
        }

        {history.length>0 && (
          <View style={{padding:S.md}}>
            <Text style={cs.historyTitle}>Recent Orders</Text>
            {history.slice(0,3).map(ord => (
              <View key={ord.id} style={cs.histCard}>
                <View style={{flexDirection:'row',justifyContent:'space-between',marginBottom:4}}>
                  <Text style={{color:C.textMut,fontSize:12}}>{ord.ts.toLocaleDateString()} · {ord.ts.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</Text>
                  <Text style={{color:C.primary,fontWeight:'800',fontSize:14}}>${ord.total.toFixed(2)}</Text>
                </View>
                <Text style={{color:C.textSec,fontSize:12,lineHeight:18}}>
                  {ord.items.map(i=>`${i.emoji} ${i.name} x${i.qty}`).join('  |  ')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <ReviewModal item={reviewTarget} visible={reviewVisible} onClose={() => setReviewVisible(false)}/>
    </View>
  );
}

// ─────────────────────────────────────────────
// RESTAURANT INFO SCREEN
// ─────────────────────────────────────────────
const HOURS = [
  { day:'Monday - Friday', time:'7:00 AM - 10:00 PM' },
  { day:'Saturday',        time:'8:00 AM - 9:00 PM'  },
  { day:'Sunday',          time:'9:00 AM - 8:00 PM'  },
];
const GALLERY_EMOJI = ['🍔','🥗','🧋','🍜','🍕','🍪','🌮','🥞'];
const STAFF_PICKS   = [
  { id:'m1', note:"Chef Marco's all-time favourite" },
  { id:'d1', note:'Most ordered drink on campus'   },
  { id:'de1',note:"Students' dessert of the year"  },
];
const FAQS = [
  { q:'Can I customise my order?',     a:'Yes! Tap "Add note" on any cart item to leave special instructions for the kitchen.' },
  { q:'How do I pay?',                 a:'We accept all major credit/debit cards, Apple Pay, and dining hall credits.' },
  { q:'Is there seating outside?',     a:'Yes - the courtyard has 30+ outdoor seats. Great for sunny days!' },
  { q:'Are allergen menus available?', a:'Absolutely. Ask any team member for our full allergen guide, or check the dietary tags on each item.' },
  { q:'Can I place group orders?',     a:'Yes! Use the Dine Together tab to coordinate group sessions, then each person can place their own order.' },
];

function InfoScreen() {
  const [openFaq, setOpenFaq] = useState(null);
  const faqAnims = useRef(FAQS.map(() => new Animated.Value(0))).current;

  const toggleFaq = idx => {
    const isOpen = openFaq===idx;
    if (!isOpen) Animated.spring(faqAnims[idx], { toValue:1, useNativeDriver:false, speed:18, bounciness:4 }).start();
    else         Animated.timing(faqAnims[idx], { toValue:0, duration:160, useNativeDriver:false }).start();
    setOpenFaq(isOpen ? null : idx);
  };

  const h = new Date().getHours();
  const d = new Date().getDay();
  const isOpen = d===0 ? (h>=9&&h<20) : d===6 ? (h>=8&&h<21) : (h>=7&&h<22);

  return (
    <View style={cs.screen}>
      <View style={cs.hdr}>
        <Text style={cs.hdrTitle}>About Us</Text>
        <View style={[cs.openBadge,{ backgroundColor:isOpen?'#122318':'#2A0E0E', borderColor:isOpen?'#1E4530':'#451818' }]}>
          <View style={[cs.openDot,{ backgroundColor:isOpen?C.green:C.accent }]}/>
          <Text style={[cs.openTx,{ color:isOpen?C.green:C.accent }]}>{isOpen?'Open Now':'Closed'}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:100}}>

        <View style={cs.heroBanner}>
          <Text style={cs.heroTitle}>CampusBites</Text>
          <Text style={cs.heroSub}>Fuelling Mahwah's finest minds since 2018</Text>
          <Text style={cs.heroBody}>
            We believe great food makes great students. Our kitchen sources local ingredients, partners with campus farms, and updates the menu seasonally. Everything is made fresh daily — no reheating, no shortcuts.
          </Text>
        </View>

        <Text style={[cs.secLbl,{paddingHorizontal:S.md,marginBottom:S.sm}]}>Gallery</Text>
        <View style={cs.gallery}>
          {GALLERY_EMOJI.map((e,i) => (
            <View key={i} style={cs.galleryTile}><Text style={{fontSize:32}}>{e}</Text></View>
          ))}
        </View>

        <View style={cs.infoSection}>
          <Text style={cs.infoSectionTitle}>Location and Contact</Text>
          <View style={cs.infoRow}><Ionicons name="location-outline" size={16} color={C.primary}/><Text style={cs.infoTx}>Mahwah Student Union, Level 2, Room 210</Text></View>
          <View style={cs.infoRow}><Ionicons name="call-outline"     size={16} color={C.primary}/><Text style={cs.infoTx}>(201) 555-0194</Text></View>
          <View style={cs.infoRow}><Ionicons name="mail-outline"     size={16} color={C.primary}/><Text style={cs.infoTx}>dining@mahwah.edu</Text></View>
          <View style={cs.infoRow}><Ionicons name="globe-outline"    size={16} color={C.primary}/><Text style={cs.infoTx}>dining.mahwah.edu</Text></View>
        </View>

        <View style={cs.infoSection}>
          <Text style={cs.infoSectionTitle}>Opening Hours</Text>
          {HOURS.map((h,i) => (
            <View key={i} style={cs.hoursRow}>
              <Text style={cs.hoursDay}>{h.day}</Text>
              <Text style={cs.hoursTime}>{h.time}</Text>
            </View>
          ))}
          <View style={cs.holidayNote}>
            <Ionicons name="information-circle-outline" size={14} color={C.blue}/>
            <Text style={{color:C.blue,fontSize:12,flex:1,marginLeft:6}}>Hours may vary during exam periods and public holidays.</Text>
          </View>
        </View>

        <View style={cs.infoSection}>
          <Text style={cs.infoSectionTitle}>Staff Picks</Text>
          {STAFF_PICKS.map(pick => {
            const item = ALL_ITEMS.find(i=>i.id===pick.id);
            if (!item) return null;
            return (
              <View key={pick.id} style={cs.staffPickCard}>
                <Text style={{fontSize:26}}>{item.emoji}</Text>
                <View style={{flex:1,marginLeft:S.sm}}>
                  <Text style={{color:C.text,fontWeight:'700',fontSize:14}}>{item.name}</Text>
                  <Text style={{color:C.textSec,fontSize:12,marginTop:2}}>{pick.note}</Text>
                  <View style={{flexDirection:'row',alignItems:'center',gap:3,marginTop:3}}>
                    <StarRow rating={item.rating} size={11}/>
                    <Text style={{color:C.primary,fontSize:11,fontWeight:'700'}}>{item.rating}</Text>
                  </View>
                </View>
                <Text style={{color:C.primary,fontWeight:'900',fontSize:15}}>${item.price.toFixed(2)}</Text>
              </View>
            );
          })}
        </View>

        <View style={cs.infoSection}>
          <Text style={cs.infoSectionTitle}>Amenities</Text>
          <View style={cs.amenitiesGrid}>
            {[
              ['wifi-outline','Free Wi-Fi'],
              ['card-outline','Card and Apple Pay'],
              ['leaf-outline','Vegan Options'],
              ['bicycle-outline','Fast Delivery'],
              ['people-outline','Group Tables'],
              ['accessibility-outline','Accessible Entry'],
            ].map(([icon,label]) => (
              <View key={label} style={cs.amenityTile}>
                <Ionicons name={icon} size={20} color={C.primary}/>
                <Text style={cs.amenityTx}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={cs.infoSection}>
          <Text style={cs.infoSectionTitle}>Frequently Asked Questions</Text>
          {FAQS.map((faq,idx) => {
            const isOpenFaq = openFaq===idx;
            const maxH = faqAnims[idx].interpolate({ inputRange:[0,1], outputRange:[0,120] });
            return (
              <View key={idx} style={cs.faqItem}>
                <TouchableOpacity onPress={() => toggleFaq(idx)} style={cs.faqQ} activeOpacity={0.75}>
                  <Text style={cs.faqQTx}>{faq.q}</Text>
                  <Ionicons name={isOpenFaq?'chevron-up':'chevron-down'} size={16} color={C.textMut}/>
                </TouchableOpacity>
                <Animated.View style={{ maxHeight:maxH, overflow:'hidden' }}>
                  <Text style={cs.faqA}>{faq.a}</Text>
                </Animated.View>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────
// DINE TOGETHER SCREEN
// ─────────────────────────────────────────────
const MY_NAME = 'You';

function DineScreen() {
  const { meetups, createMeetup, joinMeetup, leaveMeetup, deleteMeetup } = useOrder();
  const [showCreate, setShowCreate] = useState(false);
  const [spot,  setSpot]   = useState('');
  const [time,  setTime]   = useState('');
  const [noteM, setNoteM]  = useState('');
  const [seats, setSeats]  = useState('4');
  const [name,  setName]   = useState('');
  const slideAnim = useRef(new Animated.Value(0)).current;

  const openCreate = () => {
    setShowCreate(true);
    Animated.spring(slideAnim, { toValue:1, useNativeDriver:false, speed:16, bounciness:6 }).start();
  };
  const closeCreate = () => {
    Animated.timing(slideAnim, { toValue:0, duration:200, useNativeDriver:false }).start(() => setShowCreate(false));
    setSpot(''); setTime(''); setNoteM(''); setSeats('4'); setName('');
  };

  const handleCreate = () => {
    if (!spot.trim() || !time.trim()) { Alert.alert('Missing info','Please enter a spot and a time.'); return; }
    createMeetup(spot.trim(), time.trim(), noteM.trim(), seats, name.trim()||MY_NAME);
    try { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); } catch(_) {}
    closeCreate();
  };

  const handleJoin = mu => {
    if (mu.joined.includes(MY_NAME)) {
      Alert.alert('Leave session?','Remove yourself from this meetup?',[
        { text:'Cancel', style:'cancel' },
        { text:'Leave',  style:'destructive', onPress:() => leaveMeetup(mu.id,MY_NAME) },
      ]);
    } else if (mu.joined.length >= mu.seats) {
      Alert.alert('Full!','This session is already at capacity.');
    } else {
      joinMeetup(mu.id, MY_NAME);
      try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); } catch(_) {}
    }
  };

  const handleDelete = mu => {
    if (mu.host!==MY_NAME && mu.host!=='You') { Alert.alert('Nope!','You can only delete your own sessions.'); return; }
    Alert.alert('Delete session?','This will remove the meetup for everyone.',[
      { text:'Cancel', style:'cancel' },
      { text:'Delete', style:'destructive', onPress:() => deleteMeetup(mu.id) },
    ]);
  };

  const formMaxH = slideAnim.interpolate({ inputRange:[0,1], outputRange:[0,430] });

  return (
    <View style={cs.screen}>
      <View style={cs.hdr}>
        <View>
          <Text style={cs.hdrTitle}>Dine Together</Text>
          <Text style={cs.hdrSub}>Find someone to eat with</Text>
        </View>
        <TouchableOpacity onPress={showCreate ? closeCreate : openCreate}
          style={[cs.iconBtn, showCreate&&{backgroundColor:C.surfaceUp}]} activeOpacity={0.8}>
          <Ionicons name={showCreate?'close':'add'} size={22} color={showCreate?C.accent:C.primary}/>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:100}}>

        <Animated.View style={{ maxHeight:formMaxH, overflow:'hidden', backgroundColor:C.surface, borderBottomWidth:1, borderBottomColor:C.border }}>
          {showCreate && (
            <View style={{padding:S.md}}>
              <Text style={cs.createTitle}>Create a Dining Session</Text>
              <Text style={cs.createLabel}>Your name (optional)</Text>
              <TextInput style={cs.createInput} placeholder="e.g. Jamie" placeholderTextColor={C.textMut} value={name} onChangeText={setName}/>
              <Text style={cs.createLabel}>Spot *</Text>
              <TextInput style={cs.createInput} placeholder="e.g. Main Dining Hall" placeholderTextColor={C.textMut} value={spot} onChangeText={setSpot}/>
              <Text style={cs.createLabel}>Time *</Text>
              <TextInput style={cs.createInput} placeholder="e.g. 12:30 PM" placeholderTextColor={C.textMut} value={time} onChangeText={setTime}/>
              <Text style={cs.createLabel}>Note</Text>
              <TextInput style={cs.createInput} placeholder="e.g. Anyone studying for finals?" placeholderTextColor={C.textMut} value={noteM} onChangeText={setNoteM}/>
              <Text style={cs.createLabel}>Seats available</Text>
              <View style={{flexDirection:'row',gap:S.sm,marginBottom:S.md}}>
                {['2','3','4','5','6'].map(n => (
                  <TouchableOpacity key={n} onPress={() => setSeats(n)} style={[cs.seatChip, seats===n&&cs.seatChipActive]} activeOpacity={0.75}>
                    <Text style={[cs.seatChipTx, seats===n&&cs.seatChipTxActive]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity onPress={handleCreate} style={cs.createBtn} activeOpacity={0.85}>
                <Ionicons name="people" size={17} color={C.bg}/>
                <Text style={cs.createBtnTx}>Post Session</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>

        <Text style={[cs.secLbl,{paddingHorizontal:S.md,marginBottom:S.sm,marginTop:S.sm}]}>
          Active Sessions ({meetups.length})
        </Text>

        {meetups.length===0 && (
          <View style={[cs.empty,{marginTop:20}]}>
            <Text style={{fontSize:48,marginBottom:12}}>🙁</Text>
            <Text style={cs.emptyTitle}>No sessions yet</Text>
            <Text style={cs.emptySub}>Tap + to start a dining session and invite others!</Text>
          </View>
        )}

        {meetups.map(mu => {
          const iAmIn    = mu.joined.includes(MY_NAME);
          const isFull   = mu.joined.length >= mu.seats;
          const spotsLeft= mu.seats - mu.joined.length;
          return (
            <View key={mu.id} style={[cs.meetupCard, iAmIn&&cs.meetupCardJoined]}>
              <View style={cs.meetupTop}>
                <Text style={cs.meetupAvatar}>{mu.avatar}</Text>
                <View style={{flex:1}}>
                  <Text style={cs.meetupHost}>{mu.host}</Text>
                  <View style={{flexDirection:'row',alignItems:'center',gap:4}}>
                    <Ionicons name="location-outline" size={12} color={C.primary}/>
                    <Text style={cs.meetupSpot}>{mu.spot}</Text>
                  </View>
                </View>
                <View style={{flexDirection:'row',alignItems:'center',gap:S.sm}}>
                  <View style={[cs.timeBadge, isFull&&{backgroundColor:'#2A0E0E',borderColor:'#451818'}]}>
                    <Ionicons name="time-outline" size={11} color={isFull?C.accent:C.primary}/>
                    <Text style={[cs.timeBadgeTx,{color:isFull?C.accent:C.primary}]}>{mu.time}</Text>
                  </View>
                  {(mu.host===MY_NAME||mu.host==='You') && (
                    <TouchableOpacity onPress={() => handleDelete(mu)} activeOpacity={0.7}>
                      <Ionicons name="trash-outline" size={15} color={C.textMut}/>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {mu.note ? <Text style={cs.meetupNote}>{mu.note}</Text> : null}

              <View style={cs.meetupBottom}>
                <View style={{flex:1}}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:4,marginBottom:4}}>
                    <Ionicons name="people-outline" size={13} color={C.textSec}/>
                    <Text style={{color:C.textSec,fontSize:12}}>{mu.joined.length}/{mu.seats} joined</Text>
                    {!isFull && <Text style={{color:C.green,fontSize:11,fontWeight:'600'}}>  {spotsLeft} spot{spotsLeft!==1?'s':''} left</Text>}
                    {isFull  && <Text style={{color:C.accent,fontSize:11,fontWeight:'600'}}>  Full</Text>}
                  </View>
                  <View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>
                    {mu.joined.map(n => (
                      <View key={n} style={[cs.memberPill, n===MY_NAME&&{backgroundColor:'#251800',borderColor:'#3D2800'}]}>
                        <Text style={[cs.memberTx, n===MY_NAME&&{color:C.primary}]}>{n===MY_NAME?'You':n}</Text>
                      </View>
                    ))}
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleJoin(mu)}
                  style={[cs.joinBtn, iAmIn&&cs.joinBtnLeave, isFull&&!iAmIn&&cs.joinBtnFull]}
                  activeOpacity={0.8}
                  disabled={isFull && !iAmIn}>
                  <Ionicons name={iAmIn?'exit-outline':'enter-outline'} size={15} color={iAmIn?C.accent:(isFull?C.textMut:C.bg)}/>
                  <Text style={[cs.joinBtnTx, iAmIn&&{color:C.accent}, isFull&&!iAmIn&&{color:C.textMut}]}>
                    {iAmIn ? 'Leave' : isFull ? 'Full' : 'Join'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────
// CUSTOM TAB BAR
// ─────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }) {
  const { itemCount } = useOrder();
  const ICONS = {
    Menu:      ['restaurant','restaurant-outline'],
    Order:     ['basket','basket-outline'],
    Favorites: ['heart','heart-outline'],
    Info:      ['information-circle','information-circle-outline'],
    Dine:      ['people','people-outline'],
  };
  return (
    <View style={cs.tabBar}>
      {state.routes.map((route,idx) => {
        const focused = state.index===idx;
        const [on,off] = ICONS[route.name]||['ellipse','ellipse-outline'];
        const onPress = () => {
          const ev = navigation.emit({ type:'tabPress', target:route.key, canPreventDefault:true });
          if (!focused && !ev.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <TouchableOpacity key={route.key} onPress={onPress} style={cs.tabItem} activeOpacity={0.7}>
            <View style={[cs.tabIconWrap, focused&&cs.tabIconActive]}>
              <Ionicons name={focused?on:off} size={19} color={focused?C.bg:C.textMut}/>
              {route.name==='Order' && itemCount>0 && (
                <View style={cs.tabBadge}><Text style={cs.tabBadgeTx}>{itemCount>99?'99+':itemCount}</Text></View>
              )}
            </View>
            <Text style={[cs.tabLbl, focused&&cs.tabLblActive]} numberOfLines={1}>{route.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─────────────────────────────────────────────
// APP ROOT
// ─────────────────────────────────────────────
const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <OrderProvider>
      <NavigationContainer>
        <StatusBar barStyle="light-content" backgroundColor={C.bg}/>
        <Tab.Navigator tabBar={props => <CustomTabBar {...props}/>} screenOptions={{ headerShown:false }}>
          <Tab.Screen name="Menu"      component={MenuScreen}      />
          <Tab.Screen name="Order"     component={OrderScreen}     />
          <Tab.Screen name="Favorites" component={FavoritesScreen} />
          <Tab.Screen name="Info"      component={InfoScreen}      />
          <Tab.Screen name="Dine"      component={DineScreen}      />
        </Tab.Navigator>
      </NavigationContainer>
    </OrderProvider>
  );
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
const cs = StyleSheet.create({
  screen:           { flex:1, backgroundColor:C.bg },
  hdr:              { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal:S.md, paddingTop:52, paddingBottom:S.md, borderBottomWidth:1, borderBottomColor:C.border },
  hdrTitle:         { fontSize:24, fontWeight:'900', color:C.primary, letterSpacing:-0.5 },
  hdrSub:           { fontSize:12, color:C.textSec, marginTop:1 },
  iconBtn:          { width:38, height:38, borderRadius:R.full, backgroundColor:C.surface, borderWidth:1, borderColor:C.border, alignItems:'center', justifyContent:'center' },
  searchBar:        { flexDirection:'row', alignItems:'center', backgroundColor:C.surface, borderRadius:R.md, marginHorizontal:S.md, marginTop:S.sm, paddingHorizontal:S.md, borderWidth:1, borderColor:C.border, gap:S.sm },
  searchInput:      { flex:1, height:44, color:C.text, fontSize:15 },
  banner:           { flexDirection:'row', alignItems:'center', gap:S.sm, marginHorizontal:S.md, marginTop:S.sm, marginBottom:4, backgroundColor:C.surfaceUp, borderRadius:R.md, padding:10, borderWidth:1 },
  bannerEmoji:      { fontSize:20 },
  bannerLabel:      { fontSize:14, fontWeight:'800', letterSpacing:-0.2 },
  bannerSub:        { fontSize:12, color:C.textSec, marginTop:1 },
  filterScroll:     { marginTop:S.sm, flexShrink:0, minHeight:44 },
  filterRow:        { paddingHorizontal:S.md, paddingBottom:S.sm, paddingTop:2, alignItems:'center', flexDirection:'row' },
  chip:             { paddingHorizontal:S.md, paddingVertical:7, borderRadius:R.full, backgroundColor:C.surface, borderWidth:1, borderColor:C.border, marginRight:S.sm },
  chipActive:       { backgroundColor:C.primary, borderColor:C.primary },
  chipTx:           { fontSize:13, fontWeight:'600', color:C.textSec },
  chipTxActive:     { color:C.bg, fontWeight:'800' },
  shakeHint:        { flexDirection:'row', alignItems:'center', gap:4, marginHorizontal:S.md, marginTop:4, marginBottom:2 },
  shakeHintTx:      { fontSize:10, color:C.textMut, fontStyle:'italic' },
  catRow:           { flexDirection:'row', alignItems:'center', marginHorizontal:S.md, marginTop:S.lg, marginBottom:S.sm, gap:S.sm },
  catLine:          { flex:1, height:1, backgroundColor:C.border },
  catLbl:           { flexDirection:'row', alignItems:'center', gap:S.xs, paddingHorizontal:S.sm },
  catTitle:         { fontSize:12, fontWeight:'700', color:C.textSec, letterSpacing:1.1, textTransform:'uppercase' },
  catBadge:         { backgroundColor:C.surfaceUp, borderRadius:R.full, paddingHorizontal:7, paddingVertical:1, borderWidth:1, borderColor:C.border },
  catBadgeTx:       { fontSize:10, fontWeight:'700', color:C.textMut },
  tag:              { borderRadius:R.full, paddingHorizontal:7, paddingVertical:2, borderWidth:1 },
  tagTx:            { fontSize:10, fontWeight:'600', letterSpacing:0.2 },
  card:             { backgroundColor:C.surface, borderRadius:R.lg, padding:S.md, marginHorizontal:S.md, marginBottom:S.sm, borderWidth:1, borderColor:C.border },
  cardTop:          { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:S.sm },
  emojiBox:         { width:50, height:50, borderRadius:R.md, backgroundColor:C.surfaceUp, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:C.border },
  cardEmoji:        { fontSize:26 },
  cardBadges:       { flexDirection:'row', alignItems:'center', gap:S.sm },
  hotBadge:         { backgroundColor:'#2A1200', borderColor:'#5A2800', borderWidth:1, borderRadius:R.full, paddingHorizontal:8, paddingVertical:3 },
  hotTx:            { fontSize:11, color:C.primary, fontWeight:'700' },
  heartBtn:         { width:32, height:32, borderRadius:R.full, backgroundColor:C.surfaceUp, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:C.border },
  cardName:         { fontSize:16, fontWeight:'700', color:C.text, marginBottom:3, letterSpacing:-0.2 },
  cardDesc:         { fontSize:13, color:C.textSec, lineHeight:18, marginBottom:S.sm },
  tagsRow:          { flexDirection:'row', flexWrap:'wrap', gap:5, marginBottom:S.sm },
  metaRow:          { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:S.sm },
  starTx:           { fontSize:12, fontWeight:'700', color:C.primary },
  revTx:            { fontSize:11, color:C.textMut },
  calTx:            { fontSize:11, color:C.textMut },
  cardBottom:       { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-end', marginTop:2 },
  price:            { fontSize:20, fontWeight:'900', color:C.primary, letterSpacing:-0.5 },
  inCart:           { fontSize:11, color:C.green, fontWeight:'600', marginTop:1 },
  reviewIconBtn:    { width:32, height:32, borderRadius:R.full, backgroundColor:C.surfaceUp, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:C.border },
  addBtnWrap:       { borderRadius:R.full, borderWidth:1.5, overflow:'hidden' },
  addBtn:           { flexDirection:'row', alignItems:'center', paddingHorizontal:S.md, paddingVertical:8, gap:4 },
  addBtnTx:         { color:C.text, fontSize:13, fontWeight:'700' },
  oi:               { backgroundColor:C.surface, borderRadius:R.md, padding:S.md, marginBottom:S.sm, borderWidth:1, borderColor:C.border },
  oiTop:            { flexDirection:'row', alignItems:'center', gap:S.sm },
  oiEmoji:          { width:42, height:42, borderRadius:R.sm, backgroundColor:C.surfaceUp, alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:C.border },
  oiName:           { fontSize:14, fontWeight:'700', color:C.text, marginBottom:2 },
  oiUnit:           { fontSize:12, color:C.textMut },
  oiNote:           { fontSize:11, color:C.textSec, marginTop:2 },
  qtyRow:           { flexDirection:'row', alignItems:'center', gap:6 },
  qtyBtn:           { width:26, height:26, borderRadius:R.full, backgroundColor:C.surfaceUp, borderWidth:1, borderColor:C.border, alignItems:'center', justifyContent:'center' },
  qtyBtnAdd:        { backgroundColor:C.primary, borderColor:C.primary },
  qtyTx:            { fontSize:15, fontWeight:'800', color:C.text, minWidth:18, textAlign:'center' },
  lineTotal:        { fontSize:15, fontWeight:'800', color:C.primary },
  oiActions:        { flexDirection:'row', justifyContent:'space-between', marginTop:S.sm, paddingTop:S.sm, borderTopWidth:1, borderTopColor:C.border },
  oiAction:         { flexDirection:'row', alignItems:'center', gap:4 },
  oiActionTx:       { fontSize:12, color:C.textMut },
  noteWrap:         { marginTop:S.sm },
  noteInput:        { backgroundColor:C.surfaceUp, borderRadius:R.sm, borderWidth:1, borderColor:C.border, padding:S.sm, color:C.text, fontSize:13, minHeight:42 },
  savNoteBtn:       { alignSelf:'flex-end', marginTop:4, paddingHorizontal:S.md, paddingVertical:4, backgroundColor:C.primary, borderRadius:R.full },
  savNoteTx:        { color:C.bg, fontSize:12, fontWeight:'700' },
  promoApplied:     { flexDirection:'row', justifyContent:'space-between', alignItems:'center', backgroundColor:'#0A2015', borderRadius:R.md, padding:S.md, borderWidth:1, borderColor:'#1A4030' },
  promoInput:       { flex:1, backgroundColor:C.surface, borderRadius:R.md, borderWidth:1, borderColor:C.border, paddingHorizontal:S.md, height:44, color:C.text, fontSize:14, fontWeight:'600', letterSpacing:0.8 },
  promoApplyBtn:    { backgroundColor:C.primary, borderRadius:R.md, paddingHorizontal:S.md, height:44, justifyContent:'center' },
  summary:          { backgroundColor:C.surface, borderRadius:R.lg, padding:S.md, marginBottom:S.md, borderWidth:1, borderColor:C.border },
  summaryHdr:       { fontSize:12, fontWeight:'700', color:C.textSec, letterSpacing:1, textTransform:'uppercase', marginBottom:S.md },
  sumRow:           { flexDirection:'row', justifyContent:'space-between', marginBottom:S.sm },
  sumLbl:           { fontSize:14, color:C.textSec },
  sumVal:           { fontSize:14, color:C.text, fontWeight:'600' },
  sumDivider:       { height:1, backgroundColor:C.border, marginVertical:S.sm },
  totalLbl:         { fontSize:17, fontWeight:'800', color:C.text },
  totalVal:         { fontSize:21, fontWeight:'900', color:C.primary, letterSpacing:-0.5 },
  etaCard:          { flexDirection:'row', alignItems:'center', gap:S.md, backgroundColor:C.surface, borderRadius:R.md, padding:S.md, marginBottom:S.lg, borderWidth:1, borderColor:C.border },
  placeBtn:         { backgroundColor:C.primary, borderRadius:R.lg, height:56, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:S.sm, shadowColor:C.primary, shadowOffset:{width:0,height:6}, shadowOpacity:0.35, shadowRadius:14, elevation:8 },
  placeBtnTx:       { color:C.bg, fontSize:17, fontWeight:'900', letterSpacing:-0.2 },
  empty:            { flex:1, alignItems:'center', justifyContent:'center', padding:S.xl },
  emptyTitle:       { fontSize:22, fontWeight:'800', color:C.text, marginBottom:S.sm },
  emptySub:         { fontSize:15, color:C.textSec, textAlign:'center', lineHeight:22 },
  hint:             { fontSize:13, color:C.textMut, textAlign:'center' },
  modalBg:          { flex:1, backgroundColor:C.overlay, alignItems:'center', justifyContent:'center', overflow:'hidden' },
  successCard:      { backgroundColor:C.surface, borderRadius:R.xl, padding:S.xl, alignItems:'center', marginHorizontal:S.lg, borderWidth:1, borderColor:C.border, width:300, shadowColor:'#000', shadowOffset:{width:0,height:10}, shadowOpacity:0.5, shadowRadius:20, elevation:12 },
  sucTitle:         { fontSize:26, fontWeight:'900', color:C.text, marginBottom:4, letterSpacing:-0.5 },
  sucSub:           { fontSize:14, color:C.textSec, marginBottom:S.md },
  sucDivider:       { width:'100%', height:1, backgroundColor:C.border, marginVertical:S.md },
  sucTotalLbl:      { fontSize:12, color:C.textMut, textTransform:'uppercase', letterSpacing:1, marginBottom:4 },
  sucTotalVal:      { fontSize:34, fontWeight:'900', color:C.primary, letterSpacing:-1, marginBottom:S.md },
  sucBtn:           { backgroundColor:C.primary, borderRadius:R.full, paddingHorizontal:S.xl, paddingVertical:12, width:'100%', alignItems:'center' },
  sucBtnTx:         { color:C.bg, fontSize:16, fontWeight:'800' },
  reviewCard:       { backgroundColor:C.surface, borderRadius:R.xl, padding:S.lg, marginHorizontal:S.lg, borderWidth:1, borderColor:C.border, width:320, shadowColor:'#000', shadowOffset:{width:0,height:10}, shadowOpacity:0.5, shadowRadius:20, elevation:12 },
  reviewTitle:      { fontSize:18, fontWeight:'900', color:C.text, letterSpacing:-0.3 },
  reviewItemRow:    { flexDirection:'row', alignItems:'center', backgroundColor:C.surfaceUp, borderRadius:R.md, padding:S.sm, marginBottom:S.md, borderWidth:1, borderColor:C.border },
  reviewSubhdr:     { fontSize:12, fontWeight:'700', color:C.textSec, letterSpacing:0.8, textTransform:'uppercase', marginBottom:S.sm },
  reviewInput:      { backgroundColor:C.surfaceUp, borderRadius:R.sm, borderWidth:1, borderColor:C.border, padding:S.sm, color:C.text, fontSize:13, minHeight:70, marginBottom:4 },
  reviewSubmitBtn:  { backgroundColor:C.primary, borderRadius:R.full, height:48, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:S.sm },
  reviewSubmitTx:   { color:C.bg, fontSize:15, fontWeight:'800' },
  pendingSection:   { paddingTop:S.md, paddingBottom:S.sm },
  pendingTitle:     { color:C.text, fontWeight:'800', fontSize:14, paddingHorizontal:S.md, marginBottom:S.sm },
  pendingCard:      { width:78, alignItems:'center', backgroundColor:C.surface, borderRadius:R.md, padding:S.sm, borderWidth:1, borderColor:C.border },
  secLbl:           { fontSize:13, fontWeight:'700', color:C.textSec, paddingTop:S.sm, paddingBottom:S.sm, letterSpacing:0.5 },
  reviewCard2:      { backgroundColor:C.surface, borderRadius:R.md, padding:S.md, marginBottom:S.sm, borderWidth:1, borderColor:C.border },
  editRevBtn:       { backgroundColor:C.surfaceUp, borderRadius:R.full, paddingHorizontal:10, paddingVertical:4, borderWidth:1, borderColor:C.border },
  historyTitle:     { fontSize:14, fontWeight:'800', color:C.text, marginBottom:S.md },
  histCard:         { backgroundColor:C.surface, borderRadius:R.md, padding:S.md, marginBottom:S.sm, borderWidth:1, borderColor:C.border },
  heartIconWrap:    { width:38, height:38, borderRadius:R.full, backgroundColor:'#280E0E', borderWidth:1, borderColor:'#420E0E', alignItems:'center', justifyContent:'center' },
  cntBadge:         { backgroundColor:C.surface, borderRadius:R.full, paddingHorizontal:10, paddingVertical:4, borderWidth:1, borderColor:C.border },
  cntBadgeTx:       { fontSize:12, fontWeight:'700', color:C.textSec },
  tabBar:           { flexDirection:'row', backgroundColor:C.surface, paddingBottom:20, paddingTop:8, paddingHorizontal:4, borderTopWidth:1, borderTopColor:C.border },
  tabItem:          { flex:1, alignItems:'center', gap:2 },
  tabIconWrap:      { width:40, height:28, borderRadius:14, alignItems:'center', justifyContent:'center' },
  tabIconActive:    { backgroundColor:C.primary },
  tabLbl:           { fontSize:9, fontWeight:'500', color:C.textMut, letterSpacing:0.2 },
  tabLblActive:     { color:C.primary, fontWeight:'700' },
  tabBadge:         { position:'absolute', top:-5, right:-4, minWidth:16, height:16, borderRadius:R.full, backgroundColor:C.accent, alignItems:'center', justifyContent:'center', paddingHorizontal:3, borderWidth:2, borderColor:C.surface },
  tabBadgeTx:       { fontSize:8, fontWeight:'800', color:'#fff' },
  openBadge:        { flexDirection:'row', alignItems:'center', gap:5, borderRadius:R.full, paddingHorizontal:10, paddingVertical:5, borderWidth:1 },
  openDot:          { width:7, height:7, borderRadius:4 },
  openTx:           { fontSize:12, fontWeight:'700' },
  heroBanner:       { margin:S.md, backgroundColor:C.surface, borderRadius:R.lg, padding:S.lg, borderWidth:1, borderColor:C.border },
  heroTitle:        { fontSize:22, fontWeight:'900', color:C.text, marginBottom:4, letterSpacing:-0.5 },
  heroSub:          { fontSize:13, color:C.primary, fontWeight:'700', marginBottom:S.sm },
  heroBody:         { fontSize:13, color:C.textSec, lineHeight:20 },
  gallery:          { flexDirection:'row', flexWrap:'wrap', paddingHorizontal:S.md, gap:S.sm, marginBottom:S.md },
  galleryTile:      { width:'22%', aspectRatio:1, backgroundColor:C.surface, borderRadius:R.md, borderWidth:1, borderColor:C.border, alignItems:'center', justifyContent:'center' },
  infoSection:      { marginHorizontal:S.md, marginBottom:S.md, backgroundColor:C.surface, borderRadius:R.lg, padding:S.md, borderWidth:1, borderColor:C.border },
  infoSectionTitle: { fontSize:14, fontWeight:'800', color:C.text, marginBottom:S.sm, letterSpacing:-0.2 },
  infoRow:          { flexDirection:'row', alignItems:'center', gap:S.sm, marginBottom:S.sm },
  infoTx:           { color:C.textSec, fontSize:13 },
  hoursRow:         { flexDirection:'row', justifyContent:'space-between', marginBottom:S.sm },
  hoursDay:         { color:C.textSec, fontSize:13 },
  hoursTime:        { color:C.text, fontSize:13, fontWeight:'600' },
  holidayNote:      { flexDirection:'row', alignItems:'center', marginTop:4, backgroundColor:'#0A1E2E', borderRadius:R.sm, padding:S.sm, borderWidth:1, borderColor:'#153050' },
  staffPickCard:    { flexDirection:'row', alignItems:'center', backgroundColor:C.surfaceUp, borderRadius:R.md, padding:S.sm, marginBottom:S.sm, borderWidth:1, borderColor:C.border },
  amenitiesGrid:    { flexDirection:'row', flexWrap:'wrap', gap:S.sm },
  amenityTile:      { width:'30%', backgroundColor:C.surfaceUp, borderRadius:R.md, padding:S.sm, alignItems:'center', gap:4, borderWidth:1, borderColor:C.border },
  amenityTx:        { color:C.textSec, fontSize:10, textAlign:'center', fontWeight:'600' },
  faqItem:          { borderBottomWidth:1, borderBottomColor:C.border },
  faqQ:             { flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingVertical:S.sm },
  faqQTx:           { color:C.text, fontSize:13, fontWeight:'600', flex:1, marginRight:S.sm },
  faqA:             { color:C.textSec, fontSize:13, lineHeight:19, paddingBottom:S.sm },
  createForm:       { borderBottomWidth:1, borderBottomColor:C.border },
  createTitle:      { fontSize:16, fontWeight:'800', color:C.text, marginBottom:S.md, letterSpacing:-0.2 },
  createLabel:      { fontSize:11, fontWeight:'600', color:C.textSec, marginBottom:4, letterSpacing:0.5, textTransform:'uppercase' },
  createInput:      { backgroundColor:C.surfaceUp, borderRadius:R.md, borderWidth:1, borderColor:C.border, paddingHorizontal:S.md, height:44, color:C.text, fontSize:14, marginBottom:S.md },
  seatChip:         { width:38, height:38, borderRadius:R.full, backgroundColor:C.surfaceUp, borderWidth:1, borderColor:C.border, alignItems:'center', justifyContent:'center' },
  seatChipActive:   { backgroundColor:C.primary, borderColor:C.primary },
  seatChipTx:       { fontSize:14, fontWeight:'700', color:C.textSec },
  seatChipTxActive: { color:C.bg },
  createBtn:        { backgroundColor:C.primary, borderRadius:R.lg, height:48, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:S.sm },
  createBtnTx:      { color:C.bg, fontSize:15, fontWeight:'800' },
  meetupCard:       { marginHorizontal:S.md, marginBottom:S.sm, backgroundColor:C.surface, borderRadius:R.lg, padding:S.md, borderWidth:1, borderColor:C.border },
  meetupCardJoined: { borderColor:'#3D2800', backgroundColor:'#1A1000' },
  meetupTop:        { flexDirection:'row', alignItems:'flex-start', gap:S.sm, marginBottom:S.sm },
  meetupAvatar:     { fontSize:28 },
  meetupHost:       { color:C.text, fontWeight:'700', fontSize:14 },
  meetupSpot:       { color:C.primary, fontSize:12, fontWeight:'600' },
  meetupNote:       { color:C.textSec, fontSize:13, lineHeight:18, marginBottom:S.sm },
  meetupBottom:     { flexDirection:'row', alignItems:'flex-end', gap:S.sm },
  timeBadge:        { flexDirection:'row', alignItems:'center', gap:3, backgroundColor:'#251800', borderRadius:R.full, paddingHorizontal:8, paddingVertical:3, borderWidth:1, borderColor:'#3D2800' },
  timeBadgeTx:      { fontSize:11, fontWeight:'700' },
  memberPill:       { backgroundColor:C.surfaceUp, borderRadius:R.full, paddingHorizontal:8, paddingVertical:3, borderWidth:1, borderColor:C.border },
  memberTx:         { color:C.textSec, fontSize:11, fontWeight:'600' },
  joinBtn:          { backgroundColor:C.primary, borderRadius:R.full, paddingHorizontal:S.md, paddingVertical:8, flexDirection:'row', alignItems:'center', gap:4, minWidth:70, justifyContent:'center' },
  joinBtnLeave:     { backgroundColor:'#2A0E0E', borderWidth:1, borderColor:'#451818' },
  joinBtnFull:      { backgroundColor:C.surfaceUp, borderWidth:1, borderColor:C.border },
  joinBtnTx:        { color:C.bg, fontSize:13, fontWeight:'800' },
});
