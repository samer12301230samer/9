// إعداد Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBAg1lDi1bJJ2XOw5AESXWAWEZMqD9fs1Y",
    authDomain: "sam1-325fc.firebaseapp.com",
    databaseURL: "https://sam1-325fc-default-rtdb.firebaseio.com",
    projectId: "sam1-325fc",
    storageBucket: "sam1-325fc.firebasestorage.app",
    messagingSenderId: "1028507001776",
    appId: "1:1028507001776:web:2ebd9449a7b5ca45deac75",
    measurementId: "G-T04ZFFBMB7"
};

// تهيئة Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap');
const minimapCtx = minimap.getContext('2d');
const customCursor = document.getElementById('customCursor');

// تعيين حجم اللعبة بحجم الشاشة الكامل
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// تعيين حجم الخريطة المصغرة
minimap.width = 200;
minimap.height = 200;

// حجم الخريطة الفعلية (أكبر بكثير من الشاشة)
const mapWidth = 15000; // تم زيادتها 3 مرات
const mapHeight = 15000; // تم زيادتها 3 مرات

// متغيرات اللعبة
let gameRunning = false;
let gamePaused = false;
let score = 0; // النقاط الرقمية الداخلية
let money = 0; // الأموال الرقمية الداخلية
let wormLength = 5;
let gameStarted = false;
let animationFrame = 0;
let mouseX = 0;
let mouseY = 0;
let useMouseControl = false;
let wormStyle = 'normal'; // نمط الدودة الحالي

// متغيرات اللاعب
let playerName = '';
let playerId = '';
let players = {}; // قائمة اللاعبين في اللعبة
let otherWorms = {}; // ديدان اللاعبين الآخرين
let playerRank = 0; // ترتيب اللاعب الحالي
let firstPlacePlayer = ''; // معرف اللاعب في المركز الأول

// متغيرات وقت اللعب
let sessionStartTime = Date.now(); // وقت بدء الجلسة الحالية
let totalPlayTime = 0; // إجمالي وقت اللعب بالمللي ثانية
let playTimeInterval = null; // مؤقت تحديث وقت اللعب
let lastLoginTime = Date.now(); // وقت آخر دخول

// متغيرات لحفظ وقت كل مستخدم
let userPlayTimes = {}; // كائن لتخزين وقت كل مستخدم
let currentUserPlayTime = 0; // وقت المستخدم الحالي
let currentUserLastUpdateTime = Date.now(); // آخر تحديث لوقت المستخدم الحالي

// مؤشرات القوى الخاصة
let magnetActive = false;
let magnetTimeLeft = 0;
let speedActive = false;
let speedTimeLeft = 0;
let multiplierActive = false;
let multiplierTimeLeft = 0;
let scoreMultiplier = 1;
let moneyMultiplier = 1; // مضاعف الأموال
let noorActive = false;
let noorTimeLeft = 0;
let noorLastBonusTime = 0; // آخر مرة تم فيها منح مكافأة النور

// متغيرات البوت
let botActive = false;
let botTimeLeft = 0;
let botStartTime = 0;
let botTarget = null; // الهدف الحالي للبوت (فاكهة أو مشروب)
let botSpeed = 150; // سرعة البوت
const botDuration = 300; // مدة عمل البوت بالثواني (5 دقائق)
const botCost = 25000000000; // B25 = 25,000,000,000

// مستويات التطوير
let magnetLevel = 0; // مستوى تطوير المغناطيس (0-3)
let speedLevel = 0; // مستوى تطوير السرعة (0-3)
// أسعار التطوير
const magnetUpgradeCosts = [100000000000, 190000000000, 999000000000]; // B100, B190, B999
const speedUpgradeCosts = [100000000000, 190000000000, 999000000000]; // B100, B190, B999

// متغيرات الفعاليات والمهام
let eventActive = false;
let eventProgress = 0;
let eventTarget = 1000000; // هدف المهمة الافتراضي
let eventReward = 999000000000; // مكافأة المهمة الافتراضية
let eventTitle = "مهمة جمع الفواكه";
let eventDescription = "اجمع 1,000,000 فاكهة للحصول على مكافأة ضخمة!";
let fruitsCollected = 0; // عدد الفواكه التي تم جمعها في المهمة الحالية

// متغيرات ميزة تقليل السرعة
let speedReducerCount = 0; // عدد مرات استخدام ميزة تقليل السرعة
const speedReducerCost = 10000000000; // B10 = 10,000,000,000

// متغيرات حفظ تقدم اللاعب
let playerData = {
    money: 0,
    wormLength: 5,
    wormStyle: 'normal',
    magnetLevel: 0,
    speedLevel: 0,
    eventProgress: 0,
    eventActive: false,
    eventTitle: "",
    eventTarget: 0,
    eventReward: 0,
    totalPlayTime: 0,
    registrationDate: null,
    lastLoginTime: null,
    speedReducerCount: 0
};

// قائمة المهام العشوائية
const randomEvents = [
    {
        title: "مهمة جمع الفواكه",
        description: "اجمع 999 فاكهة للحصول على مكافأة ضخمة!",
        target: 999,
        reward: 999000000000,
        type: "fruits"
    },
    {
        title: "مهمة جمع الفواكه",
        description: "اجمع 2500 فاكهة للحصول على مكافأة ضخمة!",
        target: 2500,
        reward: 9999999,
        type: "fruits"
    },
    {
        title: "مهمة الطول",
        description: "اجعل طول الدودة يصل إلى 25000 للحصول على مكافأة",
        target: 25000,
        reward: 600000000000,
        type: "length"
    },
    {
        title: "مهمة الطول",
        description: "اجعل طول الدودة يصل إلى 30000 للحصول على مكافأة!",
        target: 30000,
        reward: 700000000000,
        type: "length"
    },
    {
        title: "مهمة الطول",
        description: "اجعل طول الدودة يصل إلى 35000 للحصول على مكافأة!",
        target: 35000,
        reward: 800000000000,
        type: "length"
    },
    {
        title: "مهمة الطول",
        description: "اجعل طول الدودة يصل إلى 40000 للحصول على مكافأة!",
        target: 40000,
        reward: 900000000000,
        type: "length"
    },
    {
        title: "مهمة الطول",
        description: "اجعل طول الدودة يصل إلى 45000 للحصول على مكافأة!",
        target: 45000,
        reward: 1000000000000,
        type: "length"
    },
    {
        title: "مهمة المشروبات",
        description: "اجمع 9999 مشروب للحصول على مكافأة ضخمة!",
        target: 9999,
        reward: 750000000000,
        type: "powerups"
    },
    {
        title: "مهمة السرعة",
        description: "احتفظ بمشروب السرعة لمدة 10 دقائق للحصول على مكافأة!",
        target: 600, // 10 دقائق بالثواني
        reward: 600000000000,
        type: "speed"
    },
    {
        title: "مهمة المغناطيس",
        description: "احتفظ بمشروب المغناطيس لمدة 30 دقيقة للحصول على مكافأة!",
        target: 1800, // 30 دقيقة بالثواني
        reward: 800000000000,
        type: "magnet"
    }
];

// دالة لتحويل النقاط إلى عملات حرفية
function convertToCurrency(points) {
    if (points >= 1000000000000) {
        const trillions = (points / 1000000000000).toFixed(1);
        return `T${trillions}`;
    } else if (points >= 1000000000) {
        const billions = (points / 1000000000).toFixed(1);
        return `B${billions}`;
    } else if (points >= 1000000) {
        const millions = (points / 1000000).toFixed(1);
        return `M${millions}`;
    } else if (points >= 1000) {
        const thousands = (points / 1000).toFixed(1);
        return `K${thousands}`;
    } else {
        return points.toString();
    }
}

// دالة لتحويل العملات الحرفية إلى نقاط رقمية
function convertToPoints(currency) {
    if (typeof currency !== 'string') return currency;
    
    if (currency.startsWith('T')) {
        return parseFloat(currency.substring(1)) * 1000000000000;
    } else if (currency.startsWith('B')) {
        return parseFloat(currency.substring(1)) * 1000000000;
    } else if (currency.startsWith('M')) {
        return parseFloat(currency.substring(1)) * 1000000;
    } else if (currency.startsWith('K')) {
        return parseFloat(currency.substring(1)) * 1000;
    } else {
        return parseFloat(currency);
    }
}

// دالة لتحويل الوقت إلى نص واضح
function formatTime(milliseconds) {
    // حساب القيم المختلفة للوقت
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);
    
    // إنشاء نص واضح
    let timeText = '';
    
    if (years > 0) {
        timeText += `${years} سنة `;
        if (months % 12 > 0) {
            timeText += `و ${months % 12} شهر `;
        }
    } else if (months > 0) {
        timeText += `${months} شهر `;
        if (days % 30 > 0) {
            timeText += `و ${days % 30} يوم `;
        }
    } else if (weeks > 0) {
        timeText += `${weeks} أسبوع `;
        if (days % 7 > 0) {
            timeText += `و ${days % 7} يوم `;
        }
    } else if (days > 0) {
        timeText += `${days} يوم `;
        if (hours % 24 > 0) {
            timeText += `و ${hours % 24} ساعة `;
        }
    } else if (hours > 0) {
        timeText += `${hours} ساعة `;
        if (minutes % 60 > 0) {
            timeText += `و ${minutes % 60} دقيقة `;
        }
    } else if (minutes > 0) {
        timeText += `${minutes} دقيقة `;
        if (seconds % 60 > 0) {
            timeText += `و ${seconds % 60} ثانية `;
        }
    } else {
        timeText = `${seconds} ثانية`;
    }
    
    return timeText;
}

// دالة لتحديث واجهة وقت اللعب
function updatePlayTimeUI() {
    // حساب وقت الجلسة الحالية
    const currentSessionTime = Date.now() - sessionStartTime;
    
    // حساب إجمالي وقت اللعب
    const totalTime = totalPlayTime + currentSessionTime;
    
    // تحديث الواجهة
    document.getElementById('playTimePlayerName').textContent = playerName;
    document.getElementById('totalPlayTime').textContent = formatTime(totalTime);
    document.getElementById('currentSessionTime').textContent = formatTime(currentSessionTime);
    
    // تحديث تاريخ التسجيل
    if (playerData.registrationDate) {
        const regDate = new Date(playerData.registrationDate);
        document.getElementById('registrationDate').textContent = regDate.toLocaleDateString('ar-SA');
    }
}

// دالة لتحديث واجهة شاشة وقتي
function updateMyTimeUI() {
    // حساب وقت الجلسة الحالية
    const currentSessionTime = Date.now() - sessionStartTime;
    
    // حساب إجمالي وقت اللعب
    const totalTime = totalPlayTime + currentSessionTime;
    
    // تحديث الواجهة
    document.getElementById('myTimePlayerName').textContent = playerName;
    document.getElementById('myTotalPlayTime').textContent = formatTime(totalTime);
    document.getElementById('myCurrentSessionTime').textContent = formatTime(currentSessionTime);
    
    // تحديث تاريخ التسجيل
    if (playerData.registrationDate) {
        const regDate = new Date(playerData.registrationDate);
        document.getElementById('myRegistrationDate').textContent = regDate.toLocaleDateString('ar-SA');
    }
    
    // تحديث وقت آخر دخول
    if (playerData.lastLoginTime) {
        const loginDate = new Date(playerData.lastLoginTime);
        document.getElementById('myLastLogin').textContent = loginDate.toLocaleString('ar-SA');
    }
}

// دالة لتحديث واجهة حالة البوت
function updateBotStatusUI() {
    // تحديث حالة البوت
    document.getElementById('botActiveStatus').textContent = botActive ? 'نعم' : 'لا';
    
    // تحديث شريط التقدم
    if (botActive) {
        const progress = ((botDuration - botTimeLeft) / botDuration) * 100;
        document.getElementById('botStatusProgressBarBar').style.width = `${progress}%`;
        document.getElementById('botStatusText').textContent = `${botDuration - botTimeLeft} / ${botDuration} ثانية`;
    } else {
        document.getElementById('botStatusProgressBarBar').style.width = '0%';
        document.getElementById('botStatusText').textContent = '0 / 300 ثانية';
    }
}

// دالة لبدء مؤقت وقت اللعب
function startPlayTimer() {
    // تحديث الواجهة فوراً
    updatePlayTimeUI();
    
    // بدء المؤقت
    playTimeInterval = setInterval(() => {
        updatePlayTimeUI();
    }, 1000); // تحديث كل ثانية
}

// دالة لإيقاف مؤقت وقت اللعب
function stopPlayTimer() {
    if (playTimeInterval) {
        clearInterval(playTimeInterval);
        playTimeInterval = null;
    }
    
    // تحديث إجمالي وقت اللعب
    const currentSessionTime = Date.now() - sessionStartTime;
    totalPlayTime += currentSessionTime;
    
    // حفظ بيانات اللاعب
    savePlayerData();
}

// دالة لحفظ بيانات اللاعب
function savePlayerData() {
    if (playerId) {
        // تحديث إجمالي وقت اللعب
        const currentSessionTime = Date.now() - sessionStartTime;
        const updatedTotalPlayTime = totalPlayTime + currentSessionTime;
        
        const playerSaveData = {
            money: money,
            wormLength: wormLength,
            wormStyle: wormStyle,
            magnetLevel: magnetLevel,
            speedLevel: speedLevel,
            eventProgress: eventProgress,
            eventActive: eventActive,
            eventTitle: eventTitle,
            eventTarget: eventTarget,
            eventReward: eventReward,
            totalPlayTime: updatedTotalPlayTime,
            registrationDate: playerData.registrationDate || Date.now(),
            lastLoginTime: lastLoginTime,
            speedReducerCount: speedReducerCount,
            lastSaved: Date.now()
        };
        
        // حفظ البيانات في Firebase
        database.ref('playerData/' + playerId).set(playerSaveData)
            .then(() => {
                console.log("تم حفظ بيانات اللاعب بنجاح");
            })
            .catch((error) => {
                console.error("خطأ في حفظ بيانات اللاعب:", error);
                
                // حفظ البيانات محلياً في حالة فشل الاتصال
                localStorage.setItem('playerData_' + playerId, JSON.stringify(playerSaveData));
            });
    }
}

// دالة لتحميل بيانات اللاعب
function loadPlayerData() {
    if (playerId) {
        // محاولة تحميل البيانات من Firebase
        database.ref('playerData/' + playerId).once('value', (snapshot) => {
            const savedData = snapshot.val();
            
            if (savedData) {
                // استعادة بيانات اللاعب
                money = savedData.money || 0;
                wormLength = savedData.wormLength || 5;
                wormStyle = savedData.wormStyle || 'normal';
                magnetLevel = savedData.magnetLevel || 0;
                speedLevel = savedData.speedLevel || 0;
                eventProgress = savedData.eventProgress || 0;
                eventActive = savedData.eventActive || false;
                eventTitle = savedData.eventTitle || "";
                eventTarget = savedData.eventTarget || 0;
                eventReward = savedData.eventReward || 0;
                totalPlayTime = savedData.totalPlayTime || 0;
                playerData.registrationDate = savedData.registrationDate || null;
                lastLoginTime = savedData.lastLoginTime || Date.now();
                speedReducerCount = savedData.speedReducerCount || 0;
                
                // تحديث واجهة المستخدم
                document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
                document.getElementById('length').textContent = `الطول: ${wormLength}`;
                
                // تحديث مستويات التطوير
                updateUpgradeLevels();
                
                // إذا كانت هناك مهمة نشطة، استعادتها
                if (eventActive && eventTitle) {
                    // إظهار إطار تقدم المهمة
                    document.getElementById('eventProgressFrame').style.display = 'block';
                    document.getElementById('eventProgressTitle').textContent = eventTitle;
                    document.getElementById('eventProgressText').textContent = `${eventProgress.toLocaleString()} / ${eventTarget.toLocaleString()}`;
                    document.getElementById('eventProgressBarFrameBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
                    document.getElementById('eventProgressReward').textContent = `المكافأة: ${convertToCurrency(eventReward)}`;
                    
                    // تحديث زر بدء المهمة
                    document.getElementById('startEventButton').disabled = true;
                    document.getElementById('startEventButton').textContent = 'المهمة نشطة...';
                }
            } else {
                // محاولة تحميل البيانات من التخزين المحلي
                const localData = localStorage.getItem('playerData_' + playerId);
                if (localData) {
                    try {
                        const parsedData = JSON.parse(localData);
                        
                        // استعادة بيانات اللاعب
                        money = parsedData.money || 0;
                        wormLength = parsedData.wormLength || 5;
                        wormStyle = parsedData.wormStyle || 'normal';
                        magnetLevel = parsedData.magnetLevel || 0;
                        speedLevel = parsedData.speedLevel || 0;
                        eventProgress = parsedData.eventProgress || 0;
                        eventActive = parsedData.eventActive || false;
                        eventTitle = parsedData.eventTitle || "";
                        eventTarget = parsedData.eventTarget || 0;
                        eventReward = parsedData.eventReward || 0;
                        totalPlayTime = parsedData.totalPlayTime || 0;
                        playerData.registrationDate = parsedData.registrationDate || null;
                        lastLoginTime = parsedData.lastLoginTime || Date.now();
                        speedReducerCount = parsedData.speedReducerCount || 0;
                        
                        // تحديث واجهة المستخدم
                        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
                        document.getElementById('length').textContent = `الطول: ${wormLength}`;
                        
                        // تحديث مستويات التطوير
                        updateUpgradeLevels();
                        
                        // إذا كانت هناك مهمة نشطة، استعادتها
                        if (eventActive && eventTitle) {
                            // إظهار إطار تقدم المهمة
                            document.getElementById('eventProgressFrame').style.display = 'block';
                            document.getElementById('eventProgressTitle').textContent = eventTitle;
                            document.getElementById('eventProgressText').textContent = `${eventProgress.toLocaleString()} / ${eventTarget.toLocaleString()}`;
                            document.getElementById('eventProgressBarFrameBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
                            document.getElementById('eventProgressReward').textContent = `المكافأة: ${convertToCurrency(eventReward)}`;
                            
                            // تحديث زر بدء المهمة
                            document.getElementById('startEventButton').disabled = true;
                            document.getElementById('startEventButton').textContent = 'المهمة نشطة...';
                        }
                        
                        // مزامنة البيانات مع Firebase عند استعادة الاتصال
                        database.ref('playerData/' + playerId).set(parsedData)
                            .then(() => {
                                console.log("تمت مزامنة بيانات اللاعب مع Firebase بنجاح");
                                // إزالة البيانات من التخزين المحلي بعد المزامنة
                                localStorage.removeItem('playerData_' + playerId);
                            })
                            .catch((error) => {
                                console.error("خطأ في مزامنة بيانات اللاعب مع Firebase:", error);
                            });
                    } catch (e) {
                        console.error("خطأ في تحليل البيانات المحفوظة محلياً:", e);
                    }
                }
            }
        }).catch((error) => {
            console.error("خطأ في تحميل بيانات اللاعب من Firebase:", error);
            
            // محاولة تحميل البيانات من التخزين المحلي
            const localData = localStorage.getItem('playerData_' + playerId);
            if (localData) {
                try {
                    const parsedData = JSON.parse(localData);
                    
                    // استعادة بيانات اللاعب
                    money = parsedData.money || 0;
                    wormLength = parsedData.wormLength || 5;
                    wormStyle = parsedData.wormStyle || 'normal';
                    magnetLevel = parsedData.magnetLevel || 0;
                    speedLevel = parsedData.speedLevel || 0;
                    eventProgress = parsedData.eventProgress || 0;
                    eventActive = parsedData.eventActive || false;
                    eventTitle = parsedData.eventTitle || "";
                    eventTarget = parsedData.eventTarget || 0;
                    eventReward = parsedData.eventReward || 0;
                    totalPlayTime = parsedData.totalPlayTime || 0;
                    playerData.registrationDate = parsedData.registrationDate || null;
                    lastLoginTime = parsedData.lastLoginTime || Date.now();
                    speedReducerCount = parsedData.speedReducerCount || 0;
                    
                    // تحديث واجهة المستخدم
                    document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
                    document.getElementById('length').textContent = `الطول: ${wormLength}`;
                    
                    // تحديث مستويات التطوير
                    updateUpgradeLevels();
                    
                    // إذا كانت هناك مهمة نشطة، استعادتها
                    if (eventActive && eventTitle) {
                        // إظهار إطار تقدم المهمة
                        document.getElementById('eventProgressFrame').style.display = 'block';
                        document.getElementById('eventProgressTitle').textContent = eventTitle;
                        document.getElementById('eventProgressText').textContent = `${eventProgress.toLocaleString()} / ${eventTarget.toLocaleString()}`;
                        document.getElementById('eventProgressBarFrameBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
                        document.getElementById('eventProgressReward').textContent = `المكافأة: ${convertToCurrency(eventReward)}`;
                        
                        // تحديث زر بدء المهمة
                        document.getElementById('startEventButton').disabled = true;
                        document.getElementById('startEventButton').textContent = 'المهمة نشطة...';
                    }
                } catch (e) {
                    console.error("خطأ في تحليل البيانات المحفوظة محلياً:", e);
                }
            }
        });
        
        // تحميل وقت اللعب الخاص بالمستخدم
        loadUserPlayTime();
    }
}

// دالة لتحميل وقت لعب المستخدم
function loadUserPlayTime() {
    if (!playerName) return;
    
    // محاولة تحميل وقت اللعب من التخزين المحلي
    const savedPlayTimes = localStorage.getItem('userPlayTimes');
    if (savedPlayTimes) {
        try {
            userPlayTimes = JSON.parse(savedPlayTimes);
            
            // استعادة وقت المستخدم الحالي
            currentUserPlayTime = userPlayTimes[playerName] || 0;
            totalPlayTime = currentUserPlayTime;
            
            // تحديث آخر وقت تحديث
            currentUserLastUpdateTime = Date.now();
            
            console.log(`تم تحميل وقت اللعب للمستخدم ${playerName}: ${currentUserPlayTime} مللي ثانية`);
        } catch (e) {
            console.error("خطأ في تحليل بيانات وقت اللعب:", e);
            userPlayTimes = {};
            currentUserPlayTime = 0;
        }
    } else {
        userPlayTimes = {};
        currentUserPlayTime = 0;
    }
}

// دالة لحفظ وقت لعب المستخدم
function saveUserPlayTime() {
    if (!playerName) return;
    
    // تحديث وقت المستخدم الحالي
    const currentTime = Date.now();
    const additionalTime = currentTime - currentUserLastUpdateTime;
    currentUserPlayTime += additionalTime;
    currentUserLastUpdateTime = currentTime;
    
    // حفظ في الكائن العام
    userPlayTimes[playerName] = currentUserPlayTime;
    
    // حفظ في التخزين المحلي
    localStorage.setItem('userPlayTimes', JSON.stringify(userPlayTimes));
    
    console.log(`تم حفظ وقت اللعب للمستخدم ${playerName}: ${currentUserPlayTime} مللي ثانية`);
}

// الدودة
class Worm {
    constructor(isPlayer = true, color = '#FF5722', style = 'normal', playerId = '') {
        this.segments = [];
        this.segmentSize = 20;
        this.baseWidth = this.segmentSize * 1.4; // العرض الأساسي للدودة
        this.width = this.baseWidth; // العرض الحالي للدودة
        this.baseSpeed = isPlayer ? 4 : 2 + Math.random() * 6; // اللاعب أسرع من الديدان AI
        this.speed = this.baseSpeed;
        this.originalSpeed = this.baseSpeed; // السرعة الأصلية (للرجوع إليها بعد تقليل السرعة)
        this.direction = { x: 1, y: 0 };
        this.color = color;
        this.style = style; // نمط الدودة
        this.growthCounter = 0;
        this.consumptionRadius = this.segmentSize; // نصف قطر الاستهلاك الأولي
        this.isPlayer = isPlayer; // هل هذه دودة اللاعب؟
        this.alive = true; // هل الدودة حية؟
        this.fruitTrail = []; // مسار الفواكه التي أكلتها الدودة
        this.growthRate = isPlayer ? 0.02 : 0.01; // معدل النمو التلقائي
        this.playerId = playerId; // معرف اللاعب
        
        // خصائص دودة التنين
        this.isDragon = style === 'dragon';
        this.isGolden = style === 'golden';
        this.isBlueDragon = style === 'blueDragon';
        this.isNoor = style === 'noor';
        this.dragonFlames = []; // لهب التنين
        
        // خصائص دودة التنين الأزرق
        this.blueDragonFlames = []; // لهب التنين الأزرق
        this.headGlow = 0; // شدة الوميض على رأس التنين الأزرق
        
        // خصائص دودة NOOR
        this.noorGlow = 0; // شدة الوميض لدودة NOOR
        this.nameGlow = 0; // شدة الوميض لاسم NOOR
        
        // إنشاء رأس الدودة في مكان عشوائي
        const startX = isPlayer ? mapWidth / 2 : Math.random() * mapWidth;
        const startY = isPlayer ? mapHeight / 2 : Math.random() * mapHeight;
        
        this.segments.push({
            x: startX,
            y: startY
        });
        
        // إضافة بعض الأجزاء الأولية
        const initialLength = isPlayer ? wormLength : 3 + Math.floor(Math.random() * 5);
        for (let i = 1; i < initialLength; i++) {
            this.segments.push({
                x: startX - i * this.segmentSize,
                y: startY
            });
        }
        
        // إذا كانت دودة تنين، اضبط السرعة
        if (this.isDragon) {
            this.baseSpeed *= 3; // أسرع 3 مرات (تم التعديل من 6 إلى 3)
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        }
        
        // إذا كانت دودة ذهبية، اضبط السرعة
        if (this.isGolden) {
            this.baseSpeed *= 2; // أسرع مرتين
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        }
        
        // إذا كانت دودة التنين الأزرق، اضبط السرعة
        if (this.isBlueDragon) {
            this.baseSpeed *= 1.5; // سرعة طبيعية (تم التعديل من 4 إلى 1.5)
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        }
        
        // إذا كانت دودة NOOR، اضبط السرعة
        if (this.isNoor) {
            this.baseSpeed *= 1.8; // سرعة جيدة
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        }
    }
    
    update() {
        if (!this.alive) return;
        
        // نمو الدودة التلقائي (بطيء جداً)
        if (this.isPlayer && Math.random() < this.growthRate) {
            this.growthCounter += 0.1;
        }
        
        // حساب الموضع الجديد للرأس
        const head = { ...this.segments[0] };
        head.x += this.direction.x * this.speed;
        head.y += this.direction.y * this.speed;
        
        // التحقق من حدود الخريطة (لا يوجد التفاف الآن)
        if (head.x < 0) head.x = 0;
        if (head.x > mapWidth) head.x = mapWidth;
        if (head.y < 0) head.y = 0;
        if (head.y > mapHeight) head.y = mapHeight;
        
        // إضافة الرأس الجديد
        this.segments.unshift(head);
        
        // حذف الذيل إذا لم نأكل فاكهة
        if (this.growthCounter > 0) {
            this.growthCounter--;
        } else {
            this.segments.pop();
        }
        
        // تحديث عرض الدودة ونصف قطر الاستهلاك بناءً على طولها
        this.updateWidth();
        
        // تحديث لهب التنين
        if (this.isDragon) {
            this.updateDragonFlames();
        }
        
        // تحديث لهب التنين الأزرق
        if (this.isBlueDragon) {
            this.updateBlueDragonFlames();
            this.updateHeadGlow();
        }
        
        // تحديث تأثيرات دودة NOOR
        if (this.isNoor) {
            this.updateNoorGlow();
        }
        
        // إذا كانت دودة لاعب آخر، أرسل تحديث الموقع إلى Firebase
        if (!this.isPlayer && this.playerId) {
            this.sendPositionUpdate();
        }
        
        // تحديث تقدم المهمة إذا كانت مهمة طول
        if (this.isPlayer && eventActive && randomEvents[0].type === "length") {
            updateEventProgress(this.segments.length);
        }
    }
    
    updateWidth() {
        // كلما زاد طول الدودة، زاد عرضها ونصف قطر الاستهلاك
        const lengthFactor = Math.min(this.segments.length / 50, 2); // الحد الأقصى للزيادة هو 3 أضعاف العرض الأساسي
        this.width = this.baseWidth * (1 + lengthFactor); // زيادة العرض حتى 3 أضعاف
        this.consumptionRadius = this.segmentSize * (1 + lengthFactor * 0.7); // زيادة نصف قطر الاستهلاك أكثر من العرض
    }
    
    draw(cameraX, cameraY) {
        if (!this.alive) return;
        
        // رسم أجزاء الدودة
        for (let i = 0; i < this.segments.length; i++) {
            const segment = this.segments[i];
            
            // حساب موضع الجزء على الشاشة
            const screenX = segment.x - cameraX;
            const screenY = segment.y - cameraY;
            
            // حساب عرض الجزء (يقل من الرأس إلى الذيل)
            const segmentWidth = this.width * (1 - (i / this.segments.length) * 0.3);
            
            // رسم الظل للجزء
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(screenX + 3, screenY + 3, segmentWidth * 0.8, segmentWidth * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // رسم الجزء
            ctx.beginPath();
            
            // الرأس أكبر ولونه مختلف
            if (i === 0) {
                // حساب مدى المغناطيس بناءً على مستوى التطوير
                let magnetRange = 2.5;
                if (magnetLevel === 1) magnetRange = 3.5;
                else if (magnetLevel === 2) magnetRange = 4.5;
                else if (magnetLevel === 3) magnetRange = 5.5;
                
                // إذا كان المغناطيس نشطاً وهذه دودة اللاعب، أضف تأثيراً حول الرأس
                if (magnetActive && this.isPlayer) {
                    const dragonMultiplier = this.isDragon ? 3 : 1;
                    const goldenMultiplier = this.isGolden ? 2 : 1;
                    const blueDragonMultiplier = this.isBlueDragon ? 1.5 : 1;
                    const noorMultiplier = this.isNoor ? 1.8 : 1;
                    ctx.fillStyle = 'rgba(33, 150, 243, 0.2)';
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, this.consumptionRadius * magnetRange * dragonMultiplier * goldenMultiplier * blueDragonMultiplier * noorMultiplier, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // رسم خطوط المغناطيس
                    ctx.strokeStyle = 'rgba(33, 150, 243, 0.5)';
                    ctx.lineWidth = 2;
                    for (let j = 0; j < 12; j++) {
                        const angle = (j / 12) * Math.PI * 2;
                        ctx.beginPath();
                        ctx.moveTo(screenX, screenY);
                        ctx.lineTo(
                            screenX + Math.cos(angle) * this.consumptionRadius * magnetRange * dragonMultiplier * goldenMultiplier * blueDragonMultiplier * noorMultiplier,
                            screenY + Math.sin(angle) * this.consumptionRadius * magnetRange * dragonMultiplier * goldenMultiplier * blueDragonMultiplier * noorMultiplier
                        );
                        ctx.stroke();
                    }
                }
                
                // إذا كانت السرعة نشطة وهذه دودة اللاعب، أضف تأثيراً حول الرأس
                if (speedActive && this.isPlayer) {
                    const dragonMultiplier = this.isDragon ? 3 : 1;
                    const goldenMultiplier = this.isGolden ? 2 : 1;
                    const blueDragonMultiplier = this.isBlueDragon ? 1.5 : 1;
                    const noorMultiplier = this.isNoor ? 1.8 : 1;
                    ctx.fillStyle = 'rgba(255, 152, 0, 0.2)';
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, this.consumptionRadius * 1.8 * dragonMultiplier * goldenMultiplier * blueDragonMultiplier * noorMultiplier, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                // إذا كان المضاعف نشطاً وهذه دودة اللاعب، أضف تأثيراً حول الرأس
                if (multiplierActive && this.isPlayer) {
                    ctx.fillStyle = 'rgba(156, 39, 176, 0.2)';
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, this.consumptionRadius * 1.6, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                // إذا كان مشروب النور نشطاً وهذه دودة اللاعب، أضف تأثيراً حول الرأس
                if (noorActive && this.isPlayer) {
                    ctx.fillStyle = 'rgba(255, 235, 59, 0.3)';
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, this.consumptionRadius * 2.2, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // رسم أشعة النور
                    ctx.strokeStyle = 'rgba(255, 235, 59, 0.6)';
                    ctx.lineWidth = 2;
                    for (let j = 0; j < 16; j++) {
                        const angle = (j / 16) * Math.PI * 2;
                        ctx.beginPath();
                        ctx.moveTo(screenX, screenY);
                        ctx.lineTo(
                            screenX + Math.cos(angle) * this.consumptionRadius * 2.2,
                            screenY + Math.sin(angle) * this.consumptionRadius * 2.2
                        );
                        ctx.stroke();
                    }
                }
                
                // إذا كان البوت نشطاً وهذه دودة اللاعب، أضف تأثيراً حول الرأس
                if (botActive && this.isPlayer) {
                    ctx.fillStyle = 'rgba(156, 39, 176, 0.3)';
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, this.consumptionRadius * 2.0, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // رسم خطوط البوت
                    ctx.strokeStyle = 'rgba(156, 39, 176, 0.6)';
                    ctx.lineWidth = 2;
                    for (let j = 0; j < 8; j++) {
                        const angle = (j / 8) * Math.PI * 2;
                        ctx.beginPath();
                        ctx.moveTo(screenX, screenY);
                        ctx.lineTo(
                            screenX + Math.cos(angle) * this.consumptionRadius * 2.0,
                            screenY + Math.sin(angle) * this.consumptionRadius * 2.0
                        );
                        ctx.stroke();
                    }
                }
                
                // رسم الرأس حسب النمط
                if (this.style === 'palestine') {
                    this.drawPalestineHead(screenX, screenY, segmentWidth);
                } else if (this.style === 'dragon') {
                    this.drawDragonHead(screenX, screenY, segmentWidth);
                } else if (this.style === 'golden') {
                    this.drawGoldenHead(screenX, screenY, segmentWidth);
                } else if (this.style === 'blueDragon') {
                    this.drawBlueDragonHead(screenX, screenY, segmentWidth);
                } else if (this.style === 'noor') {
                    this.drawNoorHead(screenX, screenY, segmentWidth);
                } else {
                    // رسم الرأس كشكل بيضاوي عريض
                    ctx.fillStyle = this.isPlayer ? '#E64A19' : this.color;
                    ctx.beginPath();
                    ctx.ellipse(screenX, screenY, segmentWidth * 0.8, segmentWidth * 0.6, 0, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // رسم العيون
                    ctx.fillStyle = 'white';
                    const eyeOffsetX = this.direction.x * 5;
                    const eyeOffsetY = this.direction.y * 5;
                    const eye1X = screenX + eyeOffsetX - this.direction.y * 5;
                    const eye1Y = screenY + eyeOffsetY + this.direction.x * 5;
                    const eye2X = screenX + eyeOffsetX + this.direction.y * 5;
                    const eye2Y = screenY + eyeOffsetY - this.direction.x * 5;
                    
                    ctx.beginPath();
                    ctx.arc(eye1X, eye1Y, 4, 0, Math.PI * 2);
                    ctx.arc(eye2X, eye2Y, 4, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // بؤبؤ العيون
                    ctx.fillStyle = 'black';
                    ctx.beginPath();
                    ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 2, 0, Math.PI * 2);
                    ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else {
                // تدرج اللون من الرأس إلى الذيل
                const colorValue = Math.floor(255 - (i / this.segments.length) * 100);
                
                if (this.style === 'palestine') {
                    // رسم أجزاء دودة علم فلسطين
                    const segmentHeight = segmentWidth * 0.5;
                    const thirdHeight = segmentHeight / 3;
                    
                    // الجزء الأسود من العلم
                    ctx.fillStyle = '#000000';
                    ctx.beginPath();
                    ctx.ellipse(screenX, screenY - thirdHeight, segmentWidth * 0.7, thirdHeight, 0, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // الجزء الأبيض من العلم
                    ctx.fillStyle = '#FFFFFF';
                    ctx.beginPath();
                    ctx.ellipse(screenX, screenY, segmentWidth * 0.7, thirdHeight, 0, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // الجزء الأخضر من العلم
                    ctx.fillStyle = '#007A3D';
                    ctx.beginPath();
                    ctx.ellipse(screenX, screenY + thirdHeight, segmentWidth * 0.7, thirdHeight, 0, 0, Math.PI * 2);
                    ctx.fill();
                } else if (this.style === 'dragon') {
                    // رسم أجزاء دودة التنين
                    this.drawDragonSegment(screenX, screenY, segmentWidth, i);
                } else if (this.style === 'golden') {
                    // رسم أجزاء دودة ذهبية
                    this.drawGoldenSegment(screenX, screenY, segmentWidth, i);
                } else if (this.style === 'blueDragon') {
                    // رسم أجزاء دودة التنين الأزرق
                    this.drawBlueDragonSegment(screenX, screenY, segmentWidth, i);
                } else if (this.style === 'noor') {
                    // رسم أجزاء دودة NOOR
                    this.drawNoorSegment(screenX, screenY, segmentWidth, i);
                } else {
                    if (this.isPlayer) {
                        ctx.fillStyle = `rgb(255, ${colorValue}, 50)`;
                    } else {
                        // الحفاظ على اللون الأساسي للديدان AI مع تدرج بسيط
                        const r = parseInt(this.color.slice(1, 3), 16);
                        const g = parseInt(this.color.slice(3, 5), 16);
                        const b = parseInt(this.color.slice(5, 7), 16);
                        ctx.fillStyle = `rgb(${Math.max(0, r - colorValue/4)}, ${Math.max(0, g - colorValue/4)}, ${Math.max(0, b - colorValue/4)})`;
                    }
                    
                    // رسم الجزء كشكل بيضاوي عريض
                    ctx.beginPath();
                    ctx.ellipse(screenX, screenY, segmentWidth * 0.7, segmentWidth * 0.5, 0, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        
        // رسم لهب التنين
        if (this.isDragon) {
            this.drawDragonFlames(cameraX, cameraY);
        }
        
        // رسم لهب التنين الأزرق
        if (this.isBlueDragon) {
            this.drawBlueDragonFlames(cameraX, cameraY);
        }
        
        // رسم اسم اللاعب فوق الدودة
        if (!this.isPlayer && this.playerId && players[this.playerId]) {
            const head = this.segments[0];
            const screenX = head.x - cameraX;
            const screenY = head.y - cameraY;
            
            ctx.fillStyle = 'white';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(players[this.playerId].name, screenX, screenY - 30);
        }
        
        // رسم تأثير التاج للاعب في المركز الأول
        if (this.playerId === firstPlacePlayer) {
            const head = this.segments[0];
            const screenX = head.x - cameraX;
            const screenY = head.y - cameraY;
            
            // رسم التاج فوق رأس الدودة
            ctx.fillStyle = '#FFD700';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('👑', screenX, screenY - 50);
        }
    }
    
    updateDragonFlames() {
        // إضافة لهب جديد من وقت لآخر
        if (Math.random() < 0.3) {
            const head = this.segments[0];
            this.dragonFlames.push({
                x: head.x - this.direction.x * this.segmentSize,
                y: head.y - this.direction.y * this.segmentSize,
                size: 5 + Math.random() * 10,
                life: 1,
                vx: -this.direction.x * (2 + Math.random() * 2) + (Math.random() - 0.5),
                vy: -this.direction.y * (2 + Math.random() * 2) + (Math.random() - 0.5)
            });
        }
        
        // تحديث اللهب
        for (let i = this.dragonFlames.length - 1; i >= 0; i--) {
            const flame = this.dragonFlames[i];
            flame.x += flame.vx;
            flame.y += flame.vy;
            flame.life -= 0.02;
            flame.size *= 0.98;
            
            if (flame.life <= 0 || flame.size < 1) {
                this.dragonFlames.splice(i, 1);
            }
        }
    }
    
    updateBlueDragonFlames() {
        // إضافة لهب أزرق جديد من وقت لآخر
        if (Math.random() < 0.4) {
            const head = this.segments[0];
            this.blueDragonFlames.push({
                x: head.x - this.direction.x * this.segmentSize,
                y: head.y - this.direction.y * this.segmentSize,
                size: 8 + Math.random() * 12,
                life: 1,
                vx: -this.direction.x * (3 + Math.random() * 3) + (Math.random() - 0.5),
                vy: -this.direction.y * (3 + Math.random() * 3) + (Math.random() - 0.5)
            });
        }
        
        // تحديث اللهب الأزرق
        for (let i = this.blueDragonFlames.length - 1; i >= 0; i--) {
            const flame = this.blueDragonFlames[i];
            flame.x += flame.vx;
            flame.y += flame.vy;
            flame.life -= 0.015;
            flame.size *= 0.97;
            
            if (flame.life <= 0 || flame.size < 1) {
                this.blueDragonFlames.splice(i, 1);
            }
        }
    }
    
    updateHeadGlow() {
        // تحديث شدة الوميض على رأس التنين الأزرق
        this.headGlow = (Math.sin(animationFrame * 0.05) + 1) / 2; // تذبذب بين 0 و 1
    }
    
    updateNoorGlow() {
        // تحديث شدة الوميض لدودة NOOR
        this.noorGlow = (Math.sin(animationFrame * 0.03) + 1) / 2; // تذبذب بين 0 و 1
        this.nameGlow = (Math.sin(animationFrame * 0.04) + 1) / 2; // تذبذب بين 0 و 1
    }
    
    drawDragonFlames(cameraX, cameraY) {
        this.dragonFlames.forEach(flame => {
            const screenX = flame.x - cameraX;
            const screenY = flame.y - cameraY;
            
            // رسم لهب متدرج
            const gradient = ctx.createRadialGradient(
                screenX, screenY, 0,
                screenX, screenY, flame.size
            );
            
            gradient.addColorStop(0, `rgba(255, 255, 255, ${flame.life})`);
            gradient.addColorStop(0.4, `rgba(255, 235, 59, ${flame.life * 0.8})`);
            gradient.addColorStop(0.7, `rgba(255, 152, 0, ${flame.life * 0.6})`);
            gradient.addColorStop(1, `rgba(244, 67, 54, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(screenX, screenY, flame.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    drawBlueDragonFlames(cameraX, cameraY) {
        this.blueDragonFlames.forEach(flame => {
            const screenX = flame.x - cameraX;
            const screenY = flame.y - cameraY;
            
            // رسم لهب أزرق متدرج
            const gradient = ctx.createRadialGradient(
                screenX, screenY, 0,
                screenX, screenY, flame.size
            );
            
            gradient.addColorStop(0, `rgba(255, 255, 255, ${flame.life})`);
            gradient.addColorStop(0.3, `rgba(227, 242, 253, ${flame.life * 0.9})`);
            gradient.addColorStop(0.6, `rgba(100, 181, 246, ${flame.life * 0.7})`);
            gradient.addColorStop(0.9, `rgba(33, 150, 243, ${flame.life * 0.5})`);
            gradient.addColorStop(1, `rgba(13, 71, 161, 0)`);
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(screenX, screenY, flame.size, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    drawDragonHead(x, y, width) {
        // رسم رأس التنين
        const headWidth = width * 1.2;
        const headHeight = width * 0.8;
        
        // جسم الرأس
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, headWidth);
        gradient.addColorStop(0, '#FFEB3B');
        gradient.addColorStop(0.7, '#FF9800');
        gradient.addColorStop(1, '#FF5722');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, headWidth, headHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم العيون
        ctx.fillStyle = '#FFEB3B';
        const eyeOffsetX = this.direction.x * 5;
        const eyeOffsetY = this.direction.y * 5;
        const eye1X = x + eyeOffsetX - this.direction.y * 5;
        const eye1Y = y + eyeOffsetY + this.direction.x * 5;
        const eye2X = x + eyeOffsetX + this.direction.y * 5;
        const eye2Y = y + eyeOffsetY - this.direction.x * 5;
        
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 6, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // بؤبؤ العيون
        ctx.fillStyle = '#F44336';
        ctx.beginPath();
        ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // فم التنين
        ctx.fillStyle = '#F44336';
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.8, y + this.direction.y * headWidth * 0.8);
        ctx.lineTo(x + this.direction.x * headWidth * 1.2 + this.direction.y * 5, y + this.direction.y * headWidth * 1.2 - this.direction.x * 5);
        ctx.lineTo(x + this.direction.x * headWidth * 1.2 - this.direction.y * 5, y + this.direction.y * headWidth * 1.2 + this.direction.x * 5);
        ctx.closePath();
        ctx.fill();
        
        // أنياب التنين
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.9 + this.direction.y * 3, y + this.direction.y * headWidth * 0.9 - this.direction.x * 3);
        ctx.lineTo(x + this.direction.x * headWidth * 1.1 + this.direction.y * 2, y + this.direction.y * headWidth * 1.1 - this.direction.x * 2);
        ctx.lineTo(x + this.direction.x * headWidth * 1.0 + this.direction.y * 5, y + this.direction.y * headWidth * 1.0 - this.direction.x * 5);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.9 - this.direction.y * 3, y + this.direction.y * headWidth * 0.9 + this.direction.x * 3);
        ctx.lineTo(x + this.direction.x * headWidth * 1.1 - this.direction.y * 2, y + this.direction.y * headWidth * 1.1 + this.direction.x * 2);
        ctx.lineTo(x + this.direction.x * headWidth * 1.0 - this.direction.y * 5, y + this.direction.y * headWidth * 1.0 + this.direction.x * 5);
        ctx.closePath();
        ctx.fill();
        
        // قرون التنين
        ctx.fillStyle = '#FFEB3B';
        ctx.beginPath();
        ctx.moveTo(x - this.direction.y * headWidth * 0.6, y + this.direction.x * headWidth * 0.6);
        ctx.lineTo(x - this.direction.y * headWidth * 0.8 - this.direction.x * 5, y + this.direction.x * headWidth * 0.8 - this.direction.y * 5);
        ctx.lineTo(x - this.direction.y * headWidth * 0.4 - this.direction.x * 3, y + this.direction.x * headWidth * 0.4 - this.direction.y * 3);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + this.direction.y * headWidth * 0.6, y - this.direction.x * headWidth * 0.6);
        ctx.lineTo(x + this.direction.y * headWidth * 0.8 - this.direction.x * 5, y - this.direction.x * headWidth * 0.8 - this.direction.y * 5);
        ctx.lineTo(x + this.direction.y * headWidth * 0.4 - this.direction.x * 3, y - this.direction.x * headWidth * 0.4 - this.direction.y * 3);
        ctx.closePath();
        ctx.fill();
    }
    
    drawBlueDragonHead(x, y, width) {
        // رسم رأس التنين الأزرق
        const headWidth = width * 1.3;
        const headHeight = width * 0.9;
        
        // جسم الرأس مع تدرج لامع
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, headWidth);
        gradient.addColorStop(0, '#E3F2FD');
        gradient.addColorStop(0.3, '#64B5F6');
        gradient.addColorStop(0.7, '#2196F3');
        gradient.addColorStop(1, '#1976D2');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, headWidth, headHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم الوميض اللامع على الرأس
        const glowIntensity = 0.3 + this.headGlow * 0.7; // بين 0.3 و 1.0
        const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, headWidth * 1.2);
        glowGradient.addColorStop(0, `rgba(227, 242, 253, ${glowIntensity * 0.8})`);
        glowGradient.addColorStop(0.5, `rgba(100, 181, 246, ${glowIntensity * 0.5})`);
        glowGradient.addColorStop(1, `rgba(33, 150, 243, 0)`);
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.ellipse(x, y, headWidth * 1.2, headHeight * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم العيون اللامعة
        ctx.fillStyle = '#FFFFFF';
        const eyeOffsetX = this.direction.x * 6;
        const eyeOffsetY = this.direction.y * 6;
        const eye1X = x + eyeOffsetX - this.direction.y * 6;
        const eye1Y = y + eyeOffsetY + this.direction.x * 6;
        const eye2X = x + eyeOffsetX + this.direction.y * 6;
        const eye2Y = y + eyeOffsetY - this.direction.x * 6;
        
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 7, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, 7, 0, Math.PI * 2);
        ctx.fill();
        
        // بؤبؤ العيون الأزرق
        ctx.fillStyle = '#1976D2';
        ctx.beginPath();
        ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // فم التنين الأزرق
        ctx.fillStyle = '#0D47A1';
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.8, y + this.direction.y * headWidth * 0.8);
        ctx.lineTo(x + this.direction.x * headWidth * 1.3 + this.direction.y * 6, y + this.direction.y * headWidth * 1.3 - this.direction.x * 6);
        ctx.lineTo(x + this.direction.x * headWidth * 1.3 - this.direction.y * 6, y + this.direction.y * headWidth * 1.3 + this.direction.x * 6);
        ctx.closePath();
        ctx.fill();
        
        // أنياب التنين الأزرق
        ctx.fillStyle = '#E3F2FD';
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.9 + this.direction.y * 4, y + this.direction.y * headWidth * 0.9 - this.direction.x * 4);
        ctx.lineTo(x + this.direction.x * headWidth * 1.2 + this.direction.y * 3, y + this.direction.y * headWidth * 1.2 - this.direction.x * 3);
        ctx.lineTo(x + this.direction.x * headWidth * 1.1 + this.direction.y * 6, y + this.direction.y * headWidth * 1.1 - this.direction.x * 6);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + this.direction.x * headWidth * 0.9 - this.direction.y * 4, y + this.direction.y * headWidth * 0.9 + this.direction.x * 4);
        ctx.lineTo(x + this.direction.x * headWidth * 1.2 - this.direction.y * 3, y + this.direction.y * headWidth * 1.2 + this.direction.x * 3);
        ctx.lineTo(x + this.direction.x * headWidth * 1.1 - this.direction.y * 6, y + this.direction.y * headWidth * 1.1 + this.direction.x * 6);
        ctx.closePath();
        ctx.fill();
        
        // قرون التنين الأزرق اللامعة
        ctx.fillStyle = '#E3F2FD';
        ctx.beginPath();
        ctx.moveTo(x - this.direction.y * headWidth * 0.7, y + this.direction.x * headWidth * 0.7);
        ctx.lineTo(x - this.direction.y * headWidth * 0.9 - this.direction.x * 6, y + this.direction.x * headWidth * 0.9 - this.direction.y * 6);
        ctx.lineTo(x - this.direction.y * headWidth * 0.5 - this.direction.x * 4, y + this.direction.x * headWidth * 0.5 - this.direction.y * 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + this.direction.y * headWidth * 0.7, y - this.direction.x * headWidth * 0.7);
        ctx.lineTo(x + this.direction.y * headWidth * 0.9 - this.direction.x * 6, y - this.direction.x * headWidth * 0.9 - this.direction.y * 6);
        ctx.lineTo(x + this.direction.y * headWidth * 0.5 - this.direction.x * 4, y - this.direction.x * headWidth * 0.5 - this.direction.y * 4);
        ctx.closePath();
        ctx.fill();
        
        // إضافة لمعان إضافي على القرون
        const hornGlow = ctx.createRadialGradient(
            x - this.direction.y * headWidth * 0.7, y + this.direction.x * headWidth * 0.7, 0,
            x - this.direction.y * headWidth * 0.7, y + this.direction.x * headWidth * 0.7, 8
        );
        hornGlow.addColorStop(0, `rgba(255, 255, 255, ${glowIntensity})`);
        hornGlow.addColorStop(1, 'rgba(227, 242, 253, 0)');
        
        ctx.fillStyle = hornGlow;
        ctx.beginPath();
        ctx.arc(x - this.direction.y * headWidth * 0.7, y + this.direction.x * headWidth * 0.7, 8, 0, Math.PI * 2);
        ctx.fill();
        
        const hornGlow2 = ctx.createRadialGradient(
            x + this.direction.y * headWidth * 0.7, y - this.direction.x * headWidth * 0.7, 0,
            x + this.direction.y * headWidth * 0.7, y - this.direction.x * headWidth * 0.7, 8
        );
        hornGlow2.addColorStop(0, `rgba(255, 255, 255, ${glowIntensity})`);
        hornGlow2.addColorStop(1, 'rgba(227, 242, 253, 0)');
        
        ctx.fillStyle = hornGlow2;
        ctx.beginPath();
        ctx.arc(x + this.direction.y * headWidth * 0.7, y - this.direction.x * headWidth * 0.7, 8, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawNoorHead(x, y, width) {
        // رسم رأس دودة NOOR بشكل ملس وليس دائري
        const headWidth = width * 1.2;
        const headHeight = width * 0.8;
        
        // جسم الرأس مع تدرج لامع بين الأخضر والأسود
        const glowIntensity = 0.3 + this.noorGlow * 0.7; // بين 0.3 و 1.0
        const gradient = ctx.createLinearGradient(
            x - headWidth, y - headHeight,
            x + headWidth, y + headHeight
        );
        gradient.addColorStop(0, `rgba(0, 0, 0, ${glowIntensity})`);
        gradient.addColorStop(0.5, `rgba(76, 175, 80, ${glowIntensity * 0.9})`);
        gradient.addColorStop(1, `rgba(0, 0, 0, ${glowIntensity})`);
        
        ctx.fillStyle = gradient;
        
        // رسم الرأس كشكل ملس وليس دائري
        ctx.beginPath();
        ctx.moveTo(x - headWidth * 0.8, y - headHeight * 0.3);
        ctx.bezierCurveTo(
            x - headWidth, y - headHeight * 0.5,
            x - headWidth, y + headHeight * 0.5,
            x - headWidth * 0.8, y + headHeight * 0.3
        );
        ctx.lineTo(x + headWidth * 0.8, y + headHeight * 0.3);
        ctx.bezierCurveTo(
            x + headWidth, y + headHeight * 0.5,
            x + headWidth, y - headHeight * 0.5,
            x + headWidth * 0.8, y - headHeight * 0.3
        );
        ctx.closePath();
        ctx.fill();
        
        // رسم الوميض اللامع على الرأس
        const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, headWidth * 1.2);
        glowGradient.addColorStop(0, `rgba(255, 255, 255, ${glowIntensity * 0.8})`);
        glowGradient.addColorStop(0.5, `rgba(76, 175, 80, ${glowIntensity * 0.5})`);
        glowGradient.addColorStop(1, `rgba(0, 0, 0, 0)`);
        
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.ellipse(x, y, headWidth * 1.2, headHeight * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم العيون اللامعة
        ctx.fillStyle = '#FFFFFF';
        const eyeOffsetX = this.direction.x * 5;
        const eyeOffsetY = this.direction.y * 5;
        const eye1X = x + eyeOffsetX - this.direction.y * 5;
        const eye1Y = y + eyeOffsetY + this.direction.x * 5;
        const eye2X = x + eyeOffsetX + this.direction.y * 5;
        const eye2Y = y + eyeOffsetY - this.direction.x * 5;
        
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 6, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // بؤبؤ العيون الخضراء
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم اسم NOOR على الجبهة
        ctx.save();
        ctx.translate(x, y - headWidth * 0.3);
        
        // حساب زاوية الدوران بناءً على اتجاه الدودة
        const angle = Math.atan2(this.direction.y, this.direction.x);
        ctx.rotate(angle);
        
        // رسم خلفية للاسم
        const nameGlowIntensity = 0.3 + this.nameGlow * 0.7; // بين 0.3 و 1.0
        const nameGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, headWidth * 0.4);
        nameGlow.addColorStop(0, `rgba(255, 255, 255, ${nameGlowIntensity * 0.8})`);
        nameGlow.addColorStop(1, `rgba(76, 175, 80, 0)`);
        
        ctx.fillStyle = nameGlow;
        ctx.beginPath();
        ctx.ellipse(0, 0, headWidth * 0.4, headWidth * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم اسم NOOR
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${headWidth * 0.3}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NOOR', 0, 0);
        
        ctx.restore();
    }
    
    drawDragonSegment(x, y, width, index) {
        // رسم أجزاء جسم التنين
        const segmentWidth = width * 0.7;
        const segmentHeight = width * 0.5;
        
        // تدرج اللون من الرأس إلى الذيل
        const colorIntensity = 1 - (index / this.segments.length) * 0.5;
        
        // جسم الجزء
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, segmentWidth);
        gradient.addColorStop(0, `rgba(255, 235, 59, ${colorIntensity})`);
        gradient.addColorStop(0.7, `rgba(255, 152, 0, ${colorIntensity * 0.8})`);
        gradient.addColorStop(1, `rgba(255, 87, 34, ${colorIntensity * 0.6})`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, segmentWidth, segmentHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // إضافة تأثير لمعان
        ctx.fillStyle = `rgba(255, 255, 255, ${0.3 * colorIntensity})`;
        ctx.beginPath();
        ctx.ellipse(x - segmentWidth * 0.3, y - segmentHeight * 0.3, segmentWidth * 0.2, segmentHeight * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawBlueDragonSegment(x, y, width, index) {
        // رسم أجزاء جسم التنين الأزرق
        const segmentWidth = width * 0.7;
        const segmentHeight = width * 0.5;
        
        // تدرج اللون من الرأس إلى الذيل
        const colorIntensity = 1 - (index / this.segments.length) * 0.3;
        
        // جسم الجزء
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, segmentWidth);
        gradient.addColorStop(0, `rgba(227, 242, 253, ${colorIntensity})`);
        gradient.addColorStop(0.7, `rgba(100, 181, 246, ${colorIntensity * 0.9})`);
        gradient.addColorStop(1, `rgba(33, 150, 243, ${colorIntensity * 0.8})`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, segmentWidth, segmentHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // إضافة تأثير لمعان أزرق
        ctx.fillStyle = `rgba(227, 242, 253, ${0.5 * colorIntensity})`;
        ctx.beginPath();
        ctx.ellipse(x - segmentWidth * 0.3, y - segmentHeight * 0.3, segmentWidth * 0.3, segmentHeight * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawNoorSegment(x, y, width, index) {
        // رسم أجزاء جسم دودة NOOR بشكل ملس وليس دائري
        const segmentWidth = width * 0.7;
        const segmentHeight = width * 0.5;
        
        // تدرج اللون من الرأس إلى الذيل
        const colorIntensity = 1 - (index / this.segments.length) * 0.3;
        
        // جسم الجزء مع تدرج بين الأخضر والأسود
        const gradient = ctx.createLinearGradient(
            x - segmentWidth, y - segmentHeight,
            x + segmentWidth, y + segmentHeight
        );
        gradient.addColorStop(0, `rgba(0, 0, 0, ${colorIntensity})`);
        gradient.addColorStop(0.5, `rgba(76, 175, 80, ${colorIntensity * 0.9})`);
        gradient.addColorStop(1, `rgba(0, 0, 0, ${colorIntensity})`);
        
        ctx.fillStyle = gradient;
        
        // رسم الجزء كشكل ملس وليس دائري
        ctx.beginPath();
        ctx.moveTo(x - segmentWidth * 0.8, y - segmentHeight * 0.3);
        ctx.bezierCurveTo(
            x - segmentWidth, y - segmentHeight * 0.5,
            x - segmentWidth, y + segmentHeight * 0.5,
            x - segmentWidth * 0.8, y + segmentHeight * 0.3
        );
        ctx.lineTo(x + segmentWidth * 0.8, y + segmentHeight * 0.3);
        ctx.bezierCurveTo(
            x + segmentWidth, y + segmentHeight * 0.5,
            x + segmentWidth, y - segmentHeight * 0.5,
            x + segmentWidth * 0.8, y - segmentHeight * 0.3
        );
        ctx.closePath();
        ctx.fill();
        
        // إضافة تأثير لمعان
        ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * colorIntensity})`;
        ctx.beginPath();
        ctx.ellipse(x - segmentWidth * 0.3, y - segmentHeight * 0.3, segmentWidth * 0.3, segmentHeight * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم اسم NOOR على بعض الأجزاء
        if (index > 0 && index < this.segments.length - 1 && index % 5 === 0) {
            ctx.save();
            ctx.translate(x, y);
            
            // حساب زاوية الدوران بناءً على اتجاه الدودة
            const angle = Math.atan2(this.direction.y, this.direction.x);
            ctx.rotate(angle);
            
            // رسم اسم NOOR
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `bold ${segmentWidth * 0.4}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('NOOR', 0, 0);
            
            ctx.restore();
        }
    }
    
    drawGoldenHead(x, y, width) {
        // رسم رأس الدودة الذهبية
        const headWidth = width * 1.2;
        const headHeight = width * 0.8;
        
        // جسم الرأس
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, headWidth);
        gradient.addColorStop(0, '#FFF59D');
        gradient.addColorStop(0.7, '#FFD700');
        gradient.addColorStop(1, '#FFA000');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, headWidth, headHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم العيون
        ctx.fillStyle = '#FFFFFF';
        const eyeOffsetX = this.direction.x * 5;
        const eyeOffsetY = this.direction.y * 5;
        const eye1X = screenX + eyeOffsetX - this.direction.y * 5;
        const eye1Y = screenY + eyeOffsetY + this.direction.x * 5;
        const eye2X = screenX + eyeOffsetX + this.direction.y * 5;
        const eye2Y = screenY + eyeOffsetY - this.direction.x * 5;
        
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 5, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // بؤبؤ العيون
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 2, 0, Math.PI * 2);
        ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم تاج ذهبي
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.moveTo(x - this.direction.y * headWidth * 0.4, y + this.direction.x * headWidth * 0.4);
        ctx.lineTo(x - this.direction.y * headWidth * 0.6 - this.direction.x * 3, y + this.direction.x * headWidth * 0.6 - this.direction.y * 3);
        ctx.lineTo(x - this.direction.y * headWidth * 0.2 - this.direction.x * 2, y + this.direction.x * headWidth * 0.2 - this.direction.y * 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + this.direction.y * headWidth * 0.4, y - this.direction.x * headWidth * 0.4);
        ctx.lineTo(x + this.direction.y * headWidth * 0.6 - this.direction.x * 3, y - this.direction.x * headWidth * 0.6 - this.direction.y * 3);
        ctx.lineTo(x + this.direction.y * headWidth * 0.2 - this.direction.x * 2, y - this.direction.x * headWidth * 0.2 - this.direction.y * 2);
        ctx.closePath();
        ctx.fill();
    }
    
    drawGoldenSegment(x, y, width, index) {
        // رسم أجزاء جسم الدودة الذهبية
        const segmentWidth = width * 0.7;
        const segmentHeight = width * 0.5;
        
        // تدرج اللون من الرأس إلى الذيل
        const colorIntensity = 1 - (index / this.segments.length) * 0.3;
        
        // جسم الجزء
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, segmentWidth);
        gradient.addColorStop(0, `rgba(255, 245, 157, ${colorIntensity})`);
        gradient.addColorStop(0.7, `rgba(255, 215, 0, ${colorIntensity * 0.9})`);
        gradient.addColorStop(1, `rgba(255, 143, 0, ${colorIntensity * 0.8})`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(x, y, segmentWidth, segmentHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // إضافة تأثير لمعان
        ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * colorIntensity})`;
        ctx.beginPath();
        ctx.ellipse(x - segmentWidth * 0.3, y - segmentHeight * 0.3, segmentWidth * 0.3, segmentHeight * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawPalestineHead(x, y, width) {
        // رسم رأس دودة علم فلسطين
        const headHeight = width * 0.6;
        const thirdHeight = headHeight / 3;
        
        // الجزء الأسود من العلم
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(x, y - thirdHeight, width * 0.8, thirdHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // الجزء الأبيض من العلم
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(x, y, width * 0.8, thirdHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // الجزء الأخضر من العلم
        ctx.fillStyle = '#007A3D';
        ctx.beginPath();
        ctx.ellipse(x, y + thirdHeight, width * 0.8, thirdHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم المثلث الأحمر
        ctx.fillStyle = '#E70013';
        ctx.beginPath();
        const triangleSize = width * 0.4;
        ctx.moveTo(x - width * 0.6, y - headHeight * 0.4);
        ctx.lineTo(x - width * 0.6 + triangleSize, y);
        ctx.lineTo(x - width * 0.6, y + headHeight * 0.4);
        ctx.closePath();
        ctx.fill();
        
        // رسم العيون
        ctx.fillStyle = 'white';
        const eyeOffsetX = this.direction.x * 5;
        const eyeOffsetY = this.direction.y * 5;
        const eye1X = screenX + eyeOffsetX - this.direction.y * 5;
        const eye1Y = screenY + eyeOffsetY + this.direction.x * 5;
        const eye2X = screenX + eyeOffsetX + this.direction.y * 5;
        const eye2Y = screenY + eyeOffsetY - this.direction.x * 5;
        
        ctx.beginPath();
        ctx.arc(eye1X, eye1Y, 4, 0, Math.PI * 2);
        ctx.arc(eye2X, eye2Y, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // بؤبؤ العيون
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(eye1X + this.direction.x * 2, eye1Y + this.direction.y * 2, 2, 0, Math.PI * 2);
        ctx.arc(eye2X + this.direction.x * 2, eye2Y + this.direction.y * 2, 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawOnMinimap() {
        if (!this.alive) return;
        
        // حساب نسبة الموضع على الخريطة المصغرة
        const head = this.segments[0];
        const minimapX = (head.x / mapWidth) * minimap.width;
        const minimapY = (head.y / mapHeight) * minimap.height;
        
        // رسم الدودة على الخريطة المصغرة
        minimapCtx.fillStyle = this.color;
        minimapCtx.beginPath();
        minimapCtx.arc(minimapX, minimapY, this.isPlayer ? 3 : 2, 0, Math.PI * 2);
        minimapCtx.fill();
        
        // إذا كان اللاعب في المركز الأول، ارسم دائرة ذهبية حوله
        if (this.playerId === firstPlacePlayer) {
            minimapCtx.strokeStyle = '#FFD700';
            minimapCtx.lineWidth = 2;
            minimapCtx.beginPath();
            minimapCtx.arc(minimapX, minimapY, 5, 0, Math.PI * 2);
            minimapCtx.stroke();
        }
    }
    
    changeDirection(x, y) {
        // منع تغيير الاتجاه إلى الاتجاه المعاكس مباشرة
        if (this.direction.x === -x && this.direction.y === -y) return;
        
        this.direction.x = x;
        this.direction.y = y;
        
        // إذا كانت دودة لاعب، أرسل تحديث الاتجاه إلى Firebase
        if (this.isPlayer && playerId) {
            this.sendDirectionUpdate();
        }
    }
    
    grow(amount) {
        this.growthCounter += amount;
        
        // تحديث طول الدودة في واجهة المستخدم إذا كانت دودة اللاعب
        if (this.isPlayer) {
            wormLength = this.segments.length + this.growthCounter;
            document.getElementById('length').textContent = `الطول: ${wormLength}`;
        }
    }
    
    checkSelfCollision() {
        // تم تعطيل التحقق من التصادم الذاتي - الدودة لا تموت
        return false;
    }
    
    checkBoundaryCollision() {
        // تم تعطيل التحقق من التصادم مع الحدود - الدودة لا تموت
        return false;
    }
    
    // تم إزالة دالة الموت بالكامل
    
    // تحديث السرعة بناءً على القوى الخاصة (لدودة اللاعب فقط)
    updateSpeed() {
        if (!this.isPlayer) return;
        
        if (speedActive) {
            // حساب معامل السرعة بناءً على مستوى التطوير
            let speedMultiplier = 1.5;
            if (speedLevel === 1) speedMultiplier = 1.8;
            else if (speedLevel === 2) speedMultiplier = 2.1;
            else if (speedLevel === 3) speedMultiplier = 2.5;
            
            // إذا كانت دودة تنين، أضف معامل إضافي
            if (this.isDragon) {
                speedMultiplier *= 3;
            }
            
            // إذا كانت دودة ذهبية، أضف معامل إضافي
            if (this.isGolden) {
                speedMultiplier *= 2;
            }
            
            // إذا كانت دودة التنين الأزرق، أضف معامل إضافي
            if (this.isBlueDragon) {
                speedMultiplier *= 1.5;
            }
            
            // إذا كانت دودة NOOR، أضف معامل إضافي
            if (this.isNoor) {
                speedMultiplier *= 1.8;
            }
            
            this.speed = this.baseSpeed * speedMultiplier;
        } else {
            this.speed = this.baseSpeed;
        }
    }
    
    // إضافة فاكهة إلى مسار الفواكه
    addFruitToTrail(fruit) {
        this.fruitTrail.push({
            x: fruit.x,
            y: fruit.y,
            size: fruit.size,
            color: fruit.color,
            type: fruit.type
        });
    }
    
    // تغيير نمط الدودة
    changeStyle(newStyle) {
        this.style = newStyle;
        if (newStyle === 'palestine') {
            // تغيير لون الدودة عند تحويلها إلى دودة علم فلسطين
            this.color = '#007A3D';
        } else if (newStyle === 'dragon') {
            // تغيير لون الدودة عند تحويلها إلى دودة التنين
            this.color = '#FF5722';
            this.isDragon = true;
            // زيادة السرعة الأساسية بمقدار 3 مرات
            this.baseSpeed *= 3;
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        } else if (newStyle === 'golden') {
            // تغيير لون الدودة عند تحويلها إلى دودة ذهبية
            this.color = '#FFD700';
            this.isGolden = true;
            // زيادة السرعة الأساسية بمقدار مرتين
            this.baseSpeed *= 2;
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        } else if (newStyle === 'blueDragon') {
            // تغيير لون الدودة عند تحويلها إلى دودة التنين الأزرق
            this.color = '#2196F3';
            this.isBlueDragon = true;
            // زيادة السرعة الأساسية بمقدار 1.5 مرة (تم التعديل من 4 إلى 1.5)
            this.baseSpeed *= 1.5;
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        } else if (newStyle === 'noor') {
            // تغيير لون الدودة عند تحويلها إلى دودة NOOR
            this.color = '#4CAF50';
            this.isNoor = true;
            // زيادة السرعة الأساسية بمقدار 1.8 مرة
            this.baseSpeed *= 1.8;
            this.speed = this.baseSpeed;
            this.originalSpeed = this.baseSpeed;
        }
        
        // إذا كانت دودة لاعب، أرسل تحديث النمط إلى Firebase
        if (this.isPlayer && playerId) {
            this.sendStyleUpdate();
        }
    }
    
    // تقليل سرعة الدودة
    reduceSpeed() {
        // تقليل السرعة بمقدار النصف (ضربف واحد)
        this.speed = Math.max(this.baseSpeed * 2.5, this.speed * 2.5);
        
        // إرسال تحديث السرعة إلى Firebase إذا كانت دودة لاعب آخر
        if (!this.isPlayer && this.playerId) {
            database.ref('players/' + this.playerId).update({
                speed: this.speed
            });
        }
        
        // إظهار تأثير تقليل السرعة
        const head = this.segments[0];
        const cameraX = head.x - canvas.width / 2;
        const cameraY = head.y - canvas.height / 2;
        const screenX = head.x - cameraX;
        const screenY = head.y - cameraY;
        
        const speedReductionEffect = document.createElement('div');
        speedReductionEffect.className = 'speedReductionEffect';
        speedReductionEffect.textContent = 'السرعة -50%';
        speedReductionEffect.style.left = `${screenX}px`;
        speedReductionEffect.style.top = `${screenY}px`;
        
        document.getElementById('gameContainer').appendChild(speedReductionEffect);
        
        // إزالة العنصر بعد انتهاء الرسوم المتحركة
        setTimeout(() => {
            speedReductionEffect.remove();
        }, 1500);
    }
    
    // إرسال تحديث الموقع إلى Firebase
    sendPositionUpdate() {
        if (!this.playerId || !this.isPlayer) return;
        
        const head = this.segments[0];
        const playerData = {
            x: head.x,
            y: head.y,
            direction: this.direction,
            segments: this.segments.length,
            style: this.style,
            color: this.color,
            money: money,
            speed: this.speed
        };
        
        database.ref('players/' + this.playerId).update(playerData);
    }
    
    // إرسال تحديث الاتجاه إلى Firebase
    sendDirectionUpdate() {
        if (!this.playerId || !this.isPlayer) return;
        
        database.ref('players/' + this.playerId).update({
            direction: this.direction
        });
    }
    
    // إرسال تحديث النمط إلى Firebase
    sendStyleUpdate() {
        if (!this.playerId || !this.isPlayer) return;
        
        database.ref('players/' + this.playerId).update({
            style: this.style,
            color: this.color
        });
    }
}

// الفواكه
class Fruit {
    constructor() {
        this.respawn();
        this.pulsePhase = Math.random() * Math.PI * 2; // طور النبضة العشوائي
        this.particles = []; // جسيمات التأثير
    }
    
    respawn() {
        this.x = Math.random() * mapWidth;
        this.y = Math.random() * mapHeight;
        this.baseSize = Math.random() * 10 + 15; // حجم عشوائي بين 15 و 25
        this.size = this.baseSize;
        this.type = Math.floor(Math.random() * 8); // نوع الفاكهة
        this.color = this.getFruitColor();
        this.points = Math.floor(this.baseSize); // النقاط تساوي حجم الفاكهة
        this.money = Math.floor(this.baseSize * 10); // الأموال تساوي حجم الفاكهة × 10
        this.growthAmount = Math.floor(this.baseSize / 5); // مقدار النمو بناءً على حجم الفاكهة
        this.pulsePhase = Math.random() * Math.PI * 2; // طور النبضة العشوائي
        this.isBeingAttracted = false; // هل يتم جذبها بواسطة المغناطيس
    }
    
    getFruitColor() {
        const colors = [
            '#FF5252', // أحمر (تفاح)
            '#FFEB3B', // أصفر (موز)
            '#4CAF50', // أخضر (تفاح أخضر)
            '#9C27B0', // بنفسجي (عنب)
            '#FF9800', // برتقالي (برتقال)
            '#E91E63', // وردي (فراولة)
            '#00BCD4', // سماوي (بلوبري)
            '#8BC34A'  // أخضر فاتح (كيوي)
        ];
        return colors[this.type];
    }
    
    update() {
        // تحديث النبضة
        this.pulsePhase += 0.05;
        this.size = this.baseSize + Math.sin(this.pulsePhase) * 3;
        
        // حساب مدى المغناطيس بناءً على مستوى التطوير
        let magnetRange = 500;
        if (magnetLevel === 1) magnetRange = 700;
        else if (magnetLevel === 2) magnetRange = 900;
        else if (magnetLevel === 3) magnetRange = 1100;
        
        // إذا كانت دودة التنين، زيد المدى
        if (worm.isDragon) {
            magnetRange *= 3;
        }
        
        // إذا كانت دودة ذهبية، زيد المدى
        if (worm.isGolden) {
            magnetRange *= 2;
        }
        
        // إذا كانت دودة التنين الأزرق، زيد المدى
        if (worm.isBlueDragon) {
            magnetRange *= 1.5;
        }
        
        // إذا كانت دودة NOOR، زيد المدى
        if (worm.isNoor) {
            magnetRange *= 1.8;
        }
        
        // إذا كان المغناطيس نشطاً، حرك الفاكهة باتجاه الدودة
        if (magnetActive && !this.isBeingAttracted) {
            const head = worm.segments[0];
            const dx = head.x - this.x;
            const dy = head.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // إذا كانت الفاكهة ضمن نطاق المغناطيس
            if (distance < magnetRange) {
                this.isBeingAttracted = true;
            }
        }
        
        // إذا كانت الفاكهة يتم جذبها، حركها باتجاه الدودة
        if (this.isBeingAttracted) {
            const head = worm.segments[0];
            const dx = head.x - this.x;
            const dy = head.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < worm.consumptionRadius + this.size) {
                // إذا وصلت الفاكهة إلى الدودة، أعد تعيينها
                this.respawn();
                this.isBeingAttracted = false;
            } else {
                // حرك الفاكهة باتجاه الدودة
                const attractionSpeed = 45; // زيادة سرعة الجذب
                this.x += (dx / distance) * attractionSpeed;
                this.y += (dy / distance) * attractionSpeed;
            }
        }
        
        // تحديث الجسيمات
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw(cameraX, cameraY) {
        // حساب موضع الفاكهة على الشاشة
        const screenX = this.x - cameraX;
        const screenY = this.y - cameraY;
        
        // رسم الفاكهة فقط إذا كانت في نطاق الرؤية
        if (screenX > -50 && screenX < canvas.width + 50 && 
            screenY > -50 && screenY < canvas.height + 50) {
            
            // إذا كانت الفاكهة يتم جذبها، ارسم خطاً بينها وبين الدودة
            if (this.isBeingAttracted) {
                ctx.strokeStyle = 'rgba(33, 150, 243, 0.7)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(canvas.width / 2, canvas.height / 2);
                ctx.lineTo(screenX, screenY);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            
            // رسم الجسيمات أولاً (خلف الفاكهة)
            this.particles.forEach(particle => {
                ctx.fillStyle = `rgba(255, 255, 255, ${particle.life * 0.5})`;
                ctx.beginPath();
                ctx.arc(
                    screenX + particle.x, 
                    screenY + particle.y, 
                    particle.size * particle.life, 
                    0, 
                    Math.PI * 2
                );
                ctx.fill();
            });
            
            // رسم الفاكهة حسب نوعها
            switch(this.type) {
                case 0: // تفاح
                    this.drawApple(screenX, screenY);
                    break;
                case 1: // موز
                    this.drawBanana(screenX, screenY);
                    break;
                case 2: // تفاح أخضر
                    this.drawGreenApple(screenX, screenY);
                    break;
                case 3: // عنب
                    this.drawGrapes(screenX, screenY);
                    break;
                case 4: // برتقال
                    this.drawOrange(screenX, screenY);
                    break;
                case 5: // فراولة
                    this.drawStrawberry(screenX, screenY);
                    break;
                case 6: // بلوبري
                    this.drawBlueberry(screenX, screenY);
                    break;
                case 7: // كيوي
                    this.drawKiwi(screenX, screenY);
                    break;
            }
            
            // إضافة تأثير لمعان للفاكهة
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.beginPath();
            ctx.arc(screenX - this.size * 0.3, screenY - this.size * 0.3, this.size * 0.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawApple(x, y) {
        // رسم جسم التفاحة
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم ساق التفاحة
        ctx.strokeStyle = '#8D6E63';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - this.size);
        ctx.lineTo(x, y - this.size - 5);
        ctx.stroke();
        
        // رسم ورقة التفاحة
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.ellipse(x + 3, y - this.size - 3, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawBanana(x, y) {
        // رسم جسم الموز
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(x, y, this.size * 0.7, this.size * 1.4, Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم خطوط الموز
        ctx.strokeStyle = '#F57F17';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - this.size * 0.5, y - this.size * 0.5);
        ctx.lineTo(x + this.size * 0.5, y + this.size * 0.5);
        ctx.stroke();
    }
    
    drawGreenApple(x, y) {
        // رسم جسم التفاحة الأخضر
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم ساق التفاحة
        ctx.strokeStyle = '#8D6E63';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - this.size);
        ctx.lineTo(x, y - this.size - 5);
        ctx.stroke();
        
        // رسم ورقة التفاحة
        ctx.fillStyle = '#388E3C';
        ctx.beginPath();
        ctx.ellipse(x + 3, y - this.size - 3, 4, 2, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }
    
    drawGrapes(x, y) {
        // رسم حبات العنب
        ctx.fillStyle = this.color;
        const grapeSize = this.size * 0.4;
        
        // رسم حبات العنب في شكل عنقود
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3 - row; col++) {
                const offsetX = (col - (3 - row) / 2 + 0.5) * grapeSize * 1.2;
                const offsetY = row * grapeSize * 1.2;
                ctx.beginPath();
                ctx.arc(x + offsetX, y - this.size * 0.5 + offsetY, grapeSize, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // رسم ساق العنب
        ctx.strokeStyle = '#8D6E63';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - this.size);
        ctx.lineTo(x, y - this.size - 5);
        ctx.stroke();
    }
    
    drawOrange(x, y) {
        // رسم جسم البرتقالة
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم نسيج البرتقالة
        ctx.strokeStyle = '#E65100';
        ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(angle) * this.size * 0.8, y + Math.sin(angle) * this.size * 0.8);
            ctx.stroke();
        }
    }
    
    drawStrawberry(x, y) {
        // رسم جسم الفراولة
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(x, y + this.size);
        ctx.bezierCurveTo(
            x - this.size, y + this.size,
            x - this.size, y - this.size * 0.5,
            x, y - this.size
        );
        ctx.bezierCurveTo(
            x + this.size, y - this.size * 0.5,
            x + this.size, y + this.size,
            x, y + this.size
        );
        ctx.fill();
        
        // رسم بذور الفراولة
        ctx.fillStyle = '#FFF9C4';
        for (let i = 0; i < 10; i++) {
            const angle = (i / 10) * Math.PI * 2;
            const distance = this.size * 0.6;
            const seedX = x + Math.cos(angle) * distance;
            const seedY = y + Math.sin(angle) * distance * 0.7;
            ctx.beginPath();
            ctx.arc(seedX, seedY, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // رسم أوراق الفراولة
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.moveTo(x - this.size * 0.7, y - this.size * 0.7);
        ctx.lineTo(x, y - this.size * 1.2);
        ctx.lineTo(x + this.size * 0.7, y - this.size * 0.7);
        ctx.fill();
    }
    
    drawBlueberry(x, y) {
        // رسم جسم البلوبيري
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(x, y, this.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم تاج البلوبيري
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.arc(x, y - this.size * 0.8, this.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم تفاصيل التاج
        ctx.strokeStyle = '#388E3C';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(x, y - this.size * 0.8);
            ctx.lineTo(x + Math.cos(angle) * this.size * 0.6, y - this.size * 0.8 + Math.sin(angle) * this.size * 0.3);
            ctx.stroke();
        }
    }
    
    drawKiwi(x, y) {
        // رسم جسم الكيوي
        ctx.fillStyle = '#8D6E63'; // اللون البني الخارجي
        ctx.beginPath();
        ctx.arc(x, y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم اللون الداخلي للكيوي
        ctx.fillStyle = '#AFCC5B'; // اللون الأخضر الداخلي
        ctx.beginPath();
        ctx.arc(x, y, this.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم المركز
        ctx.fillStyle = '#FFFFFF'; // اللون الأبيض في المنتصف
        ctx.beginPath();
        ctx.arc(x, y, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // رسم البذور
        ctx.fillStyle = '#000000'; // لون البذور السوداء
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const distance = this.size * (0.3 + Math.random() * 0.4);
            const seedX = x + Math.cos(angle) * distance;
            const seedY = y + Math.sin(angle) * distance;
            ctx.beginPath();
            ctx.arc(seedX, seedY, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    createParticles() {
        // إنشاء جسيمات عند أكل الفاكهة
        for (let i = 0; i < 15; i++) {
            const angle = (i / 15) * Math.PI * 2;
            const speed = 2 + Math.random() * 3;
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 2 + Math.random() * 3,
                life: 1
            });
        }
    }
    
    drawOnMinimap() {
        // حساب نسبة الموضع على الخريطة المصغرة
        const minimapX = (this.x / mapWidth) * minimap.width;
        const minimapY = (this.y / mapHeight) * minimap.height;
        
        // رسم الفاكهة على الخريطة المصغرة
        minimapCtx.fillStyle = this.color;
        minimapCtx.beginPath();
        minimapCtx.arc(minimapX, minimapY, 2, 0, Math.PI * 2);
        minimapCtx.fill();
    }
    
    checkCollision(worm) {
        const head = worm.segments[0];
        const dx = head.x - this.x;
        const dy = head.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // إذا كانت دودة التنين، زيد نصف قطر الاستهلاك
        let consumptionRadius = worm.consumptionRadius;
        if (worm.isDragon) {
            consumptionRadius *= 2;
        }
        
        // إذا كانت دودة ذهبية، زيد نصف قطر الاستهلاك
        if (worm.isGolden) {
            consumptionRadius *= 1.5;
        }
        
        // إذا كانت دودة التنين الأزرق، زيد نصف قطر الاستهلاك
        if (worm.isBlueDragon) {
            consumptionRadius *= 1.5;
        }
        
        // إذا كانت دودة NOOR، زيد نصف قطر الاستهلاك
        if (worm.isNoor) {
            consumptionRadius *= 1.8;
        }
        
        return distance < consumptionRadius + this.size;
    }
}

// المشروبات (القوى الخاصة)
class PowerUp {
    constructor(type) {
        this.type = type; // 0: مغناطيس، 1: سرعة، 2: مضاعف، 3-17: مشروبات أسطورية، 18: نور
        this.respawn();
        this.pulsePhase = Math.random() * Math.PI * 2; // طور النبضة العشوائي
        this.particles = []; // جسيمات التأثير
        this.rotation = 0; // زاوية الدوران
    }
    
    respawn() {
        this.x = Math.random() * mapWidth;
        this.y = Math.random() * mapHeight;
        this.size = 30; // حجم المشروب
        this.pulsePhase = Math.random() * Math.PI * 2; // طور النبضة العشوائي
        
        // تعيين الخصائص حسب نوع المشروب
        switch(this.type) {
            case 0: // مغناطيس
                this.color = '#2196F3'; // أزرق
                this.duration = 172800; // 48 ساعة (172800 ثانية)
                this.name = 'مغناطيس';
                this.multiplier = 1;
                break;
            case 1: // سرعة
                this.color = '#FF9800'; // برتقالي
                this.duration = 3196800; // 888 ساعة (3196800 ثانية)
                this.name = 'سرعة';
                this.multiplier = 1;
                break;
            case 2: // مضاعف
                this.color = '#9C27B0'; // بنفسجي
                this.duration = 86400; // 24 ساعة (86400 ثانية)
                this.name = 'مضاعف';
                this.multiplier = 2;
                break;
            case 3: // X999
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X999';
                this.multiplier = 999;
                this.isLegendary = true;
                break;
            case 4: // X99999
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X99999';
                this.multiplier = 99999;
                this.isLegendary = true;
                break;
            case 5: // X999999
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X999999';
                this.multiplier = 999999;
                this.isLegendary = true;
                break;
            case 6: // X99
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X99';
                this.multiplier = 99;
                this.isLegendary = true;
                break;
            case 7: // X100
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X100';
                this.multiplier = 100;
                this.isLegendary = true;
                break;
            case 8: // X1000
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X1000';
                this.multiplier = 1000;
                this.isLegendary = true;
                break;
            case 9: // X100000
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X100000';
                this.multiplier = 100000;
                this.isLegendary = true;
                break;
            case 10: // X40000
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X40000';
                this.multiplier = 40000;
                this.isLegendary = true;
                break;
            case 11: // X4000
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X4000';
                this.multiplier = 4000;
                this.isLegendary = true;
                break;
            case 12: // X400
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X400';
                this.multiplier = 400;
                this.isLegendary = true;
                break;
            case 13: // X500
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X500';
                this.multiplier = 500;
                this.isLegendary = true;
                break;
            case 14: // X600
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X600';
                this.multiplier = 600;
                this.isLegendary = true;
                break;
            case 15: // X700
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X700';
                this.multiplier = 700;
                this.isLegendary = true;
                break;
            case 16: // X800
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X800';
                this.multiplier = 800;
                this.isLegendary = true;
                break;
            case 17: // X900
                this.color = '#FFD700'; // ذهبي
                this.duration = -1; // دائم
                this.name = 'X900';
                this.multiplier = 900;
                this.isLegendary = true;
                break;
            case 18: // نور
                this.color = '#FFEB3B'; // أصفر فاتح
                this.duration = 18000; // 5 ساعات (18000 ثانية)
                this.name = 'نور';
                this.multiplier = 1;
                this.bonusAmount = 5000000000; // 5,000,000,000 نقطة كل 25 ثوانٍ
                this.bonusInterval = 25; // كل 25 ثوانٍ
                break;
        }
    }
    
    update() {
        // تحديث النبضة
        this.pulsePhase += 0.05;
        const pulseFactor = 1 + Math.sin(this.pulsePhase) * 0.2;
        this.currentSize = this.size * pulseFactor;
        
        // تحديث الدوران
        this.rotation += 0.02;
        
        // حساب مدى المغناطيس بناءً على مستوى التطوير
        let magnetRange = 600;
        if (magnetLevel === 1) magnetRange = 800;
        else if (magnetLevel === 2) magnetRange = 1000;
        else if (magnetLevel === 3) magnetRange = 1200;
        
        // إذا كانت دودة التنين، زيد المدى
        if (worm.isDragon) {
            magnetRange *= 3;
        }
        
        // إذا كانت دودة ذهبية، زيد المدى
        if (worm.isGolden) {
            magnetRange *= 2;
        }
        
        // إذا كانت دودة التنين الأزرق، زيد المدى
        if (worm.isBlueDragon) {
            magnetRange *= 1.5;
        }
        
        // إذا كانت دودة NOOR، زيد المدى
        if (worm.isNoor) {
            magnetRange *= 1.8;
        }
        
        // إذا كان المغناطيس نشطاً، حرك المشروب باتجاه الدودة
        if (magnetActive && this.type !== 0 && this.type !== 18) { // لا تجذب مشروب المغناطيس أو النور نفسه
            const head = worm.segments[0];
            const dx = head.x - this.x;
            const dy = head.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // إذا كان المشروب ضمن نطاق المغناطيس
            if (distance < magnetRange) { // نطاق المغناطيس للمشروبات
                // حرك المشروب باتجاه الدودة
                const attractionSpeed = 8;
                this.x += (dx / distance) * attractionSpeed;
                this.y += (dy / distance) * attractionSpeed;
            }
        }
        
        // تحديث الجسيمات
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw(cameraX, cameraY) {
        // حساب موضع المشروب على الشاشة
        const screenX = this.x - cameraX;
        const screenY = this.y - cameraY;
        
        // رسم المشروب فقط إذا كان في نطاق الرؤية
        if (screenX > -50 && screenX < canvas.width + 50 && 
            screenY > -50 && screenY < canvas.height + 50) {
            
            // إذا كان المغناطيس نشطاً وهذا ليس مشروب مغناطيس أو نور، ارسم خطاً بينه وبين الدودة
            if (magnetActive && this.type !== 0 && this.type !== 18) {
                ctx.strokeStyle = 'rgba(33, 150, 243, 0.7)';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 5]);
                ctx.beginPath();
                ctx.moveTo(canvas.width / 2, canvas.height / 2);
                ctx.lineTo(screenX, screenY);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            
            // حفظ حالة السياق
            ctx.save();
            
            // نقل مركز الدوران إلى مركز المشروب
            ctx.translate(screenX, screenY);
            ctx.rotate(this.rotation);
            
            // رسم الجسيمات أولاً (خلف المشروب)
            this.particles.forEach(particle => {
                ctx.fillStyle = `rgba(255, 255, 255, ${particle.life * 0.5})`;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
                ctx.fill();
            });
            
            // رسم الظل للمشروب
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.ellipse(5, 5, this.currentSize * 0.8, this.currentSize * 0.4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // رسم زجاجة المشروب
            this.drawBottle();
            
            // استعادة حالة السياق
            ctx.restore();
            
            // رسم تأثير لمعان
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            ctx.beginPath();
            ctx.arc(screenX - this.currentSize * 0.3, screenY - this.currentSize * 0.3, this.currentSize * 0.2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawBottle() {
        // رسم جسم الزجاجة
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.8;
        ctx.fillRect(-this.currentSize * 0.6, -this.currentSize, this.currentSize * 1.2, this.currentSize * 2);
        
        // رسم رقبة الزجاجة
        ctx.fillRect(-this.currentSize * 0.3, -this.currentSize * 1.5, this.currentSize * 0.6, this.currentSize * 0.5);
        
        // رسم غطاء الزجاجة
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-this.currentSize * 0.4, -this.currentSize * 1.6, this.currentSize * 0.8, this.currentSize * 0.2);
        
        // استعادة الشفافية
        ctx.globalAlpha = 1.0;
        
        // رسم شعار المشروب
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `${this.currentSize * 0.6}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        switch(this.type) {
            case 0: // مغناطيس
                ctx.fillText('M', 0, 0);
                break;
            case 1: // سرعة
                ctx.fillText('S', 0, 0);
                break;
            case 2: // مضاعف
                ctx.fillText('X', 0, 0);
                break;
            case 18: // نور
                // رسم نجمة بدلاً من النص
                ctx.font = `${this.currentSize * 0.8}px Arial`;
                ctx.fillText('★', 0, 0);
                break;
            default: // المشروبات الأسطورية
                ctx.font = `${this.currentSize * 0.4}px Arial`;
                ctx.fillText(this.name, 0, 0);
                break;
        }
    }
    
    createParticles() {
        // إنشاء جسيمات عند أكل المشروب
        const particleCount = this.isLegendary ? 50 : 30;
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const speed = 3 + Math.random() * 4;
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: 3 + Math.random() * 4,
                life: 1
            });
        }
    }
    
    drawOnMinimap() {
        // حساب نسبة الموضع على الخريطة المصغرة
        const minimapX = (this.x / mapWidth) * minimap.width;
        const minimapY = (this.y / mapHeight) * minimap.height;
        
        // رسم المشروب على الخريطة المصغرة
        if (this.type === 18) { // مشروب النور
            // رسم نجمة لامعة لمشروب النور
            minimapCtx.fillStyle = '#FFEB3B';
            minimapCtx.font = '12px Arial';
            minimapCtx.textAlign = 'center';
            minimapCtx.textBaseline = 'middle';
            minimapCtx.fillText('★', minimapX, minimapY);
            
            // رسم اسم "نور" بجانب النجمة
            minimapCtx.fillStyle = '#FFFFFF';
            minimapCtx.font = '8px Arial';
            minimapCtx.fillText('نور', minimapX, minimapY + 10);
        } else {
            minimapCtx.fillStyle = this.color;
            minimapCtx.fillRect(minimapX - 3, minimapY - 3, 6, 6);
        }
    }
    
    checkCollision(worm) {
        const head = worm.segments[0];
        const dx = head.x - this.x;
        const dy = head.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // إذا كانت دودة التنين، زيد نصف قطر الاستهلاك
        let consumptionRadius = worm.consumptionRadius;
        if (worm.isDragon) {
            consumptionRadius *= 2;
        }
        
        // إذا كانت دودة ذهبية، زيد نصف قطر الاستهلاك
        if (worm.isGolden) {
            consumptionRadius *= 1.5;
        }
        
        // إذا كانت دودة التنين الأزرق، زيد نصف قطر الاستهلاك
        if (worm.isBlueDragon) {
            consumptionRadius *= 1.5;
        }
        
        // إذا كانت دودة NOOR، زيد نصف قطر الاستهلاك
        if (worm.isNoor) {
            consumptionRadius *= 1.8;
        }
        
        return distance < consumptionRadius + this.size;
    }
    
    activate() {
        // تفعيل تأثير المشروب حسب نوعه
        switch(this.type) {
            case 0: // مغناطيس
                magnetActive = true;
                magnetTimeLeft = this.duration;
                document.getElementById('magnetIndicator').style.display = 'flex';
                document.getElementById('magnetTimer').textContent = magnetTimeLeft;
                break;
            case 1: // سرعة
                speedActive = true;
                speedTimeLeft = this.duration;
                worm.updateSpeed();
                document.getElementById('speedIndicator').style.display = 'flex';
                document.getElementById('speedTimer').textContent = speedTimeLeft;
                break;
            case 2: // مضاعف
                multiplierActive = true;
                multiplierTimeLeft = this.duration; // 24 ساعة
                scoreMultiplier = this.multiplier;
                moneyMultiplier = this.multiplier;
                document.getElementById('multiplierIndicator').style.display = 'flex';
                document.getElementById('multiplierTimer').textContent = multiplierTimeLeft;
                break;
            case 18: // نور
                noorActive = true;
                noorTimeLeft = this.duration; // 5 ساعات
                noorLastBonusTime = Date.now(); // تسجيل وقت تفعيل المشروب
                
                // منح النقاط الفورية عند شرب المشروب
                money += this.bonusAmount;
                document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
                
                document.getElementById('noorIndicator').style.display = 'flex';
                document.getElementById('noorTimer').textContent = noorTimeLeft;
                
                // إرسال تحديث النقاط إلى Firebase
                if (playerId) {
                    database.ref('players/' + playerId).update({
                        money: money
                    });
                }
                break;
            default: // المشروبات الأسطورية
                // إنشاء تأثير أسطوري
                const head = worm.segments[0];
                const cameraX = head.x - canvas.width / 2;
                const cameraY = head.y - canvas.height / 2;
                const screenX = this.x - cameraX;
                const screenY = this.y - cameraY;
                
                const legendaryEffect = document.createElement('div');
                legendaryEffect.className = 'legendaryEffect';
                legendaryEffect.textContent = `${this.name}!`;
                legendaryEffect.style.left = `${screenX}px`;
                legendaryEffect.style.top = `${screenY}px`;
                
                document.getElementById('gameContainer').appendChild(legendaryEffect);
                
                // إزالة العنصر بعد انتهاء الرسوم المتحركة
                setTimeout(() => {
                    legendaryEffect.remove();
                }, 2000);
                
                // تطبيق المضاعف
                scoreMultiplier = this.multiplier;
                moneyMultiplier = this.multiplier;
                document.getElementById('multiplierIndicator').style.display = 'flex';
                document.getElementById('multiplierTimer').textContent = '∞'; // رمز اللانهاية
                break;
        }
    }
}

// إنشاء الدودة والفواكه والمشروبات
let worm;
let fruits = [];
let powerUps = [];

// دالة لإنشاء تأثير المضاعفة
function createMultiplierEffect(x, y, multiplier) {
    const multiplierElement = document.createElement('div');
    multiplierElement.className = 'multiplierEffect';
    multiplierElement.textContent = `X${multiplier}`;
    multiplierElement.style.left = `${x}px`;
    multiplierElement.style.top = `${y}px`;
    
    // تغيير اللون حسب قيمة المضاعف
    if (multiplier >= 100000) {
        multiplierElement.style.color = '#FF0000'; // أحمر للمضاعفات العالية جداً
    } else if (multiplier >= 10000) {
        multiplierElement.style.color = '#FF5722'; // برتقالي للمضاعفات العالية جداً
    } else if (multiplier >= 1000) {
        multiplierElement.style.color = '#9C27B0'; // بنفسجي للمضاعفات العالية
    } else if (multiplier >= 100) {
        multiplierElement.style.color = '#3F51B5'; // أزرق للمضاعفات المتوسطة
    } else if (multiplier >= 10) {
        multiplierElement.style.color = '#FF9800'; // برتقالي للمضاعفات المنخفضة
    } else {
        multiplierElement.style.color = '#FFEB3B'; // أصفر فاتح للمضاعفات المنخفضة جداً
    }
    
    document.getElementById('gameContainer').appendChild(multiplierElement);
    
    // إزالة العنصر بعد انتهاء الرسوم المتحركة
    setTimeout(() => {
        multiplierElement.remove();
    }, 1500);
}

// دالة لإنشاء تأثير جمع البوت
function createBotCollectEffect(x, y, text) {
    const botCollectElement = document.createElement('div');
    botCollectElement.className = 'botCollectEffect';
    botCollectElement.textContent = text;
    botCollectElement.style.left = `${x}px`;
    botCollectElement.style.top = `${y}px`;
    
    document.getElementById('gameContainer').appendChild(botCollectElement);
    
    // إزالة العنصر بعد انتهاء الرسوم المتحركة
    setTimeout(() => {
        botCollectElement.remove();
    }, 1500);
}

// دالة لإنشاء مؤشر البوت النشط
function createBotActiveIndicator() {
    // إزالة أي مؤشر موجود مسبقاً
    const existingIndicator = document.querySelector('.botActiveIndicator');
    if (existingIndicator) {
        existingIndicator.remove();
    }
    
    // إنشاء مؤشر جديد
    const botIndicator = document.createElement('div');
    botIndicator.className = 'botActiveIndicator';
    botIndicator.textContent = '♥البوت قيد الخدمة♥';
    
    document.getElementById('gameContainer').appendChild(botIndicator);
}

// دالة لإزالة مؤشر البوت النشط
function removeBotActiveIndicator() {
    const botIndicator = document.querySelector('.botActiveIndicator');
    if (botIndicator) {
        botIndicator.remove();
    }
}

// دالة للبحث عن أقرب فاكهة أو مشروب
function findNearestTarget() {
    let nearestTarget = null;
    let nearestDistance = Infinity;
    
    // البحث عن أقرب فاكهة
    for (const fruit of fruits) {
        const head = worm.segments[0];
        const dx = head.x - fruit.x;
        const dy = head.y - fruit.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestTarget = {
                type: 'fruit',
                object: fruit,
                x: fruit.x,
                y: fruit.y
            };
        }
    }
    
    // البحث عن أقرب مشروب
    for (const powerUp of powerUps) {
        const head = worm.segments[0];
        const dx = head.x - powerUp.x;
        const dy = head.y - powerUp.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestTarget = {
                type: 'powerUp',
                object: powerUp,
                x: powerUp.x,
                y: powerUp.y
            };
        }
    }
    
    return nearestTarget;
}

// دالة لتحريك البوت نحو الهدف
function moveBotTowardsTarget(target) {
    if (!target) return;
    
    const head = worm.segments[0];
    const dx = target.x - head.x;
    const dy = target.y - head.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 0) {
        // حساب اتجاه الحركة
        const directionX = dx / distance;
        const directionY = dy / distance;
        
        // تغيير اتجاه الدودة
        worm.changeDirection(directionX, directionY);
    }
}

// دالة لتحديث البوت
function updateBot() {
    if (!botActive) return;
    
    // تحديث وقت البوت المتبقي
    const currentTime = Date.now();
    const elapsedSeconds = Math.floor((currentTime - botStartTime) / 1000);
    botTimeLeft = Math.max(0, botDuration - elapsedSeconds);
    
    // تحديث واجهة المستخدم
    document.getElementById('botTimer').textContent = botTimeLeft;
    updateBotStatusUI();
    
    // التحقق من انتهاء وقت البوت
    if (botTimeLeft <= 0) {
        deactivateBot();
        return;
    }
    
    // البحث عن هدف جديد إذا لم يكن هناك هدف أو تم الوصول للهدف الحالي
    if (!botTarget || !botTarget.object) {
        botTarget = findNearestTarget();
    } else {
        // التحقق من الوصول للهدف الحالي
        const head = worm.segments[0];
        const dx = head.x - botTarget.x;
        const dy = head.y - botTarget.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < worm.consumptionRadius + 20) {
            // تم الوصول للهدف، ابحث عن هدف جديد
            botTarget = findNearestTarget();
        }
    }
    
    // تحريك البوت نحو الهدف
    moveBotTowardsTarget(botTarget);
}

// دالة لتفعيل البوت
function activateBot() {
    if (money < botCost) {
        // عرض رسالة عدم كفاية الأموال
        const message = document.createElement('div');
        message.style.position = 'absolute';
        message.style.top = '50%';
        message.style.left = '50%';
        message.style.transform = 'translate(-50%, -50%)';
        message.style.backgroundColor = 'rgba(244, 67, 54, 0.9)';
        message.style.color = 'white';
        message.style.padding = '20px';
        message.style.borderRadius = '10px';
        message.style.fontSize = '24px';
        message.style.zIndex = '1000';
        message.textContent = `لا تملك ما يكفي من الأموال! تحتاج إلى ${convertToCurrency(botCost)}`;
        
        document.getElementById('gameContainer').appendChild(message);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            message.remove();
        }, 3000);
        
        return;
    }
    
    // خصم تكلفة البوت
    money -= botCost;
    document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
    
    // تفعيل البوت
    botActive = true;
    botStartTime = Date.now();
    botTimeLeft = botDuration;
    
    // إظهار مؤشر البوت النشط
    createBotActiveIndicator();
    
    // إظهار مؤشر البوت في واجهة المستخدم
    document.getElementById('botIndicator').style.display = 'flex';
    document.getElementById('botTimer').textContent = botTimeLeft;
    
    // إظهار إطار حالة البوت
    document.getElementById('botStatusFrame').style.display = 'block';
    updateBotStatusUI();
    
    // إرسال تحديث النقاط إلى Firebase
    if (playerId) {
        database.ref('players/' + playerId).update({
            money: money
        });
    }
    
    // حفظ بيانات اللاعب
    savePlayerData();
    
    // إغلاق شاشة البوت
    closeBot();
    
    // عرض رسالة تفعيل البوت
    const message = document.createElement('div');
    message.style.position = 'absolute';
    message.style.top = '50%';
    message.style.left = '50%';
    message.style.transform = 'translate(-50%, -50%)';
    message.style.backgroundColor = 'rgba(156, 39, 176, 0.9)';
    message.style.color = 'white';
    message.style.padding = '20px';
    message.style.borderRadius = '10px';
    message.style.fontSize = '24px';
    message.style.zIndex = '1000';
    message.textContent = 'تم تفعيل البوت الذكي بنجاح!';
    
    document.getElementById('gameContainer').appendChild(message);
    
    // إزالة الرسالة بعد 3 ثواني
    setTimeout(() => {
        message.remove();
    }, 3000);
}

// دالة لإلغاء تفعيل البوت
function deactivateBot() {
    botActive = false;
    botTimeLeft = 0;
    botTarget = null;
    
    // إخفاء مؤشر البوت النشط
    removeBotActiveIndicator();
    
    // إخفاء مؤشر البوت في واجهة المستخدم
    document.getElementById('botIndicator').style.display = 'none';
    
    // إخفاء إطار حالة البوت
    document.getElementById('botStatusFrame').style.display = 'none';
    
    // عرض رسالة انتهاء البوت
    const message = document.createElement('div');
    message.style.position = 'absolute';
    message.style.top = '50%';
    message.style.left = '50%';
    message.style.transform = 'translate(-50%, -50%)';
    message.style.backgroundColor = 'rgba(156, 39, 176, 0.9)';
    message.style.color = 'white';
    message.style.padding = '20px';
    message.style.borderRadius = '10px';
    message.style.fontSize = '24px';
    message.style.zIndex = '1000';
    message.textContent = 'انتهى وقت البوت!';
    
    document.getElementById('gameContainer').appendChild(message);
    
    // إزالة الرسالة بعد 3 ثواني
    setTimeout(() => {
        message.remove();
    }, 3000);
}

function initGame() {
    worm = new Worm(true, '#FF5722', wormStyle, playerId);
    fruits = [];
    powerUps = [];
    score = 0;
    money = 0;
    wormLength = 5;
    scoreMultiplier = 1;
    moneyMultiplier = 1;
    document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
    document.getElementById('length').textContent = `الطول: ${wormLength}`;
    
    // إخفاء مؤشرات القوى الخاصة
    document.getElementById('magnetIndicator').style.display = 'none';
    document.getElementById('speedIndicator').style.display = 'none';
    document.getElementById('multiplierIndicator').style.display = 'none';
    document.getElementById('noorIndicator').style.display = 'none';
    document.getElementById('botIndicator').style.display = 'none';
    
    // إنشاء كميات هائلة من الفواكه (تم زيادتها 5 مرات)
    for (let i = 0; i < 50000; i++) { // تم زيادة الكمية 5 مرات
        fruits.push(new Fruit());
    }
    
    // إنشاء المشروبات (زيادة عدد مشروبات المغناطيس والمشروبات الأسطورية)
    // 60 مشروب مغناطيس، 15 مشروب سرعة، 15 مشروب مضاعف
    for (let i = 0; i < 60; i++) { // تم زيادة الكمية 3 مرات
        powerUps.push(new PowerUp(0)); // مغناطيس
    }
    
    for (let i = 0; i < 15; i++) { // تم زيادة الكمية 3 مرات
        powerUps.push(new PowerUp(1)); // سرعة
        powerUps.push(new PowerUp(2)); // مضاعف
    }
    
    // إضافة المشروبات الأسطورية
    powerUps.push(new PowerUp(3)); // X999
    powerUps.push(new PowerUp(4)); // X99999
    powerUps.push(new PowerUp(5)); // X999999
    powerUps.push(new PowerUp(6)); // X9999999
    powerUps.push(new PowerUp(7)); // X1000000
    powerUps.push(new PowerUp(8)); // X2000000
    powerUps.push(new PowerUp(9)); // X3000000
    powerUps.push(new PowerUp(10)); // X4000000
    powerUps.push(new PowerUp(11)); // X5000000
    powerUps.push(new PowerUp(12)); // X6000000
    powerUps.push(new PowerUp(13)); // X7000000
    powerUps.push(new PowerUp(14)); // X8000000
    powerUps.push(new PowerUp(15)); // X9000000
    powerUps.push(new PowerUp(16)); // X10000000
    powerUps.push(new PowerUp(17)); // X11000000
    
    // إضافة مشروبات النور بكثافة على كامل الخريطة
    for (let i = 0; i < 100; i++) { // 100 مشروب نور منتشرة على الخريطة
        powerUps.push(new PowerUp(18)); // نور
    }
}

// تحديث مؤشرات القوى الخاصة
function updatePowerUps() {
    // تحديث المغناطيس
    if (magnetActive) {
        magnetTimeLeft--;
        document.getElementById('magnetTimer').textContent = magnetTimeLeft;
        
        if (magnetTimeLeft <= 0) {
            magnetActive = false;
            document.getElementById('magnetIndicator').style.display = 'none';
        }
    }
    
    // تحديث السرعة
    if (speedActive) {
        speedTimeLeft--;
        document.getElementById('speedTimer').textContent = speedTimeLeft;
        
        if (speedTimeLeft <= 0) {
            speedActive = false;
            worm.updateSpeed();
            document.getElementById('speedIndicator').style.display = 'none';
        }
    }
    
    // تحديث المضاعف
    if (multiplierActive) {
        multiplierTimeLeft--;
        document.getElementById('multiplierTimer').textContent = multiplierTimeLeft;
        
        if (multiplierTimeLeft <= 0) {
            multiplierActive = false;
            scoreMultiplier = 1;
            moneyMultiplier = 1;
            document.getElementById('multiplierIndicator').style.display = 'none';
        }
    }
    
    // تحديث مشروب النور
    if (noorActive) {
        noorTimeLeft--;
        document.getElementById('noorTimer').textContent = noorTimeLeft;
        
        // التحقق من مرور 5 ثوانٍ لمنح المكافأة
        const currentTime = Date.now();
        if (currentTime - noorLastBonusTime >= 5000) { // 5000 مللي ثانية = 5 ثوانٍ
            noorLastBonusTime = currentTime;
            
            // منح مكافأة النور
            money += 5000000000; // 5,000,000,000 نقطة
            document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
            
            // إرسال تحديث النقاط إلى Firebase
            if (playerId) {
                database.ref('players/' + playerId).update({
                    money: money
                });
            }
            
            // إنشاء تأثير المكافأة
            const head = worm.segments[0];
            const cameraX = head.x - canvas.width / 2;
            const cameraY = head.y - canvas.height / 2;
            const screenX = head.x - cameraX;
            const screenY = head.y - cameraY;
            
            const bonusEffect = document.createElement('div');
            bonusEffect.className = 'multiplierEffect';
            bonusEffect.textContent = '+5,000,000,000';
            bonusEffect.style.color = '#FFEB3B';
            bonusEffect.style.left = `${screenX}px`;
            bonusEffect.style.top = `${screenY}px`;
            
            document.getElementById('gameContainer').appendChild(bonusEffect);
            
            // إزالة العنصر بعد انتهاء الرسوم المتحركة
            setTimeout(() => {
                bonusEffect.remove();
            }, 1500);
        }
        
        if (noorTimeLeft <= 0) {
            noorActive = false;
            document.getElementById('noorIndicator').style.display = 'none';
        }
    }
    
    // تحديث البوت
    updateBot();
    
    // تحديث تقدم المهام النشطة
    if (eventActive) {
        // تحديث مهمة السرعة
        if (randomEvents[0].type === "speed" && speedActive) {
            updateEventProgress(speedTimeLeft);
        }
        
        // تحديث مهمة المغناطيس
        if (randomEvents[0].type === "magnet" && magnetActive) {
            updateEventProgress(magnetTimeLeft);
        }
    }
}

// رسم الخلفية
function drawBackground(cameraX, cameraY) {
    // حساب إزاحة الخلفية لإنشاء تأثير الشبكة
    const gridSize = 50;
    const offsetX = cameraX % gridSize;
    const offsetY = cameraY % gridSize;
    
    // رسم الشبكة
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // رسم الخطوط العمودية
    for (let x = -offsetX; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // رسم الخطوط الأفقية
    for (let y = -offsetY; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
    
    // رسم الحدود الشفافة
    const boundarySize = 20;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);
    
    // الحد الأيمن
    ctx.beginPath();
    ctx.moveTo(mapWidth - boundarySize - cameraX, 0);
    ctx.lineTo(mapWidth - boundarySize - cameraX, canvas.height);
    ctx.stroke();
    
    // الحد الأيسر
    ctx.beginPath();
    ctx.moveTo(-boundarySize - cameraX, 0);
    ctx.lineTo(-boundarySize - cameraX, canvas.height);
    ctx.stroke();
    
    // الحد السفلي
    ctx.beginPath();
    ctx.moveTo(0, mapHeight - boundarySize - cameraY);
    ctx.lineTo(canvas.width, mapHeight - boundarySize - cameraY);
    ctx.stroke();
    
    // الحد العلوي
    ctx.beginPath();
    ctx.moveTo(0, -boundarySize - cameraY);
    ctx.lineTo(canvas.width, -boundarySize - cameraY);
    ctx.stroke();
    
    ctx.setLineDash([]);
}

// تحديث الخريطة المصغرة
function updateMinimap() {
    // مسح الخريطة المصغرة
    minimapCtx.fillStyle = '#2a5d34';
    minimapCtx.fillRect(0, 0, minimap.width, minimap.height);
    
    // رسم حدود الخريطة المصغرة
    minimapCtx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    minimapCtx.lineWidth = 1;
    minimapCtx.strokeRect(0, 0, minimap.width, minimap.height);
    
    // رسم الفواكه على الخريطة المصغرة
    fruits.forEach(fruit => {
        fruit.drawOnMinimap();
    });
    
    // رسم المشروبات على الخريطة المصغرة
    powerUps.forEach(powerUp => {
        powerUp.drawOnMinimap();
    });
    
    // رسم الدودة على الخريطة المصغرة
    worm.drawOnMinimap();
    
    // رسم ديدان اللاعبين الآخرين على الخريطة المصغرة
    Object.values(otherWorms).forEach(otherWorm => {
        otherWorm.drawOnMinimap();
    });
    
    // رسم منطقة الرؤية الحالية على الخريطة المصغرة
    const head = worm.segments[0];
    const viewX = (head.x / mapWidth) * minimap.width;
    const viewY = (head.y / mapHeight) * minimap.height;
    const viewWidth = (canvas.width / mapWidth) * minimap.width;
    const viewHeight = (canvas.height / mapHeight) * minimap.height;
    
    minimapCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    minimapCtx.lineWidth = 2;
    minimapCtx.strokeRect(
        viewX - viewWidth / 2,
        viewY - viewHeight / 2,
        viewWidth,
        viewHeight
    );
}

// تحديث قائمة اللاعبين والترتيب
function updatePlayersList() {
    const playersList = document.getElementById('playersList');
    playersList.innerHTML = '';
    
    // إنشاء مصفوفة من اللاعبين مع نقاطهم
    const playersArray = [];
    
    // إضافة اللاعب الحالي
    playersArray.push({
        id: playerId,
        name: playerName,
        money: money,
        isCurrent: true
    });
    
    // إضافة اللاعبين الآخرين (جميعهم، سواء كانوا متصلين أم لا)
    Object.keys(players).forEach(id => {
        if (id !== playerId) { // استبعاد اللاعب الحالي من القائمة الثانية
            playersArray.push({
                id: id,
                name: players[id].name,
                money: players[id].money || 0,
                isCurrent: false
            });
        }
    });
    
    // ترتيب اللاعبين حسب الأموال (من الأعلى إلى الأقل)
    playersArray.sort((a, b) => b.money - a.money);
    
    // تحديد من هو في المركز الأول
    const newFirstPlacePlayer = playersArray.length > 0 ? playersArray[0].id : '';
    
    // إذا تغير المتصدر، أظهر إعلانًا
    if (newFirstPlacePlayer !== firstPlacePlayer && newFirstPlacePlayer !== '') {
        const firstPlayer = playersArray.find(p => p.id === newFirstPlacePlayer);
        if (firstPlayer) {
            showFirstPlaceAnnouncement(firstPlayer.name);
        }
    }
    
    // تحديث المتغير العام
    firstPlacePlayer = newFirstPlacePlayer;
    
    // تحديث ترتيب اللاعب الحالي
    playerRank = playersArray.findIndex(p => p.id === playerId) + 1;
    
    // عرض اللاعبين في القائمة
    playersArray.forEach((player, index) => {
        const playerDiv = document.createElement('div');
        
        // إضافة الكلاسات المناسبة
        if (player.isCurrent) {
            playerDiv.className = 'playerName current';
        } else {
            playerDiv.className = 'playerName';
        }
        
        // إذا كان اللاعب في المركز الأول، أضف كلاسًا خاصًا
        if (index === 0) {
            playerDiv.classList.add('first');
        }
        
        // إنشاء محتوى اللاعب
        playerDiv.innerHTML = `
            <div>
                <span class="playerRank">#${index + 1}</span>
                ${player.name}
            </div>
            <div class="playerScore">${convertToCurrency(player.money)}</div>
        `;
        
        playersList.appendChild(playerDiv);
    });
}

// إظهار إعلان عندما يصل لاعب للمركز الأول
function showFirstPlaceAnnouncement(playerName) {
    const announcement = document.createElement('div');
    announcement.className = 'firstPlaceAnnouncement';
    announcement.textContent = `${playerName} في المركز الأول! 🏆`;
    
    document.getElementById('gameContainer').appendChild(announcement);
    
    // إزالة الإعلان بعد انتهاء الرسوم المتحركة
    setTimeout(() => {
        announcement.remove();
    }, 2000);
}

// تحديث تقدم المهمة
function updateEventProgress(progress) {
    if (!eventActive) return;
    
    eventProgress = Math.min(progress, eventTarget);
    
    // تحديث واجهة المستخدم
    document.getElementById('eventProgress').textContent = eventProgress.toLocaleString();
    document.getElementById('eventProgressBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
    
    // تحديث إطار تقدم المهمة
    document.getElementById('eventProgressFrame').style.display = 'block';
    document.getElementById('eventProgressTitle').textContent = eventTitle;
    document.getElementById('eventProgressText').textContent = `${eventProgress.toLocaleString()} / ${eventTarget.toLocaleString()}`;
    document.getElementById('eventProgressBarFrameBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
    document.getElementById('eventProgressReward').textContent = `المكافأة: ${convertToCurrency(eventReward)}`;
    
    // حفظ تقدم المهمة
    savePlayerData();
    
    // التحقق من إكمال المهمة
    if (eventProgress >= eventTarget) {
        completeEvent();
    }
}

// إكمال المهمة
function completeEvent() {
    eventActive = false;
    
    // منح المكافأة
    money += eventReward;
    document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
    
    // إرسال تحديث النقاط إلى Firebase
    if (playerId) {
        database.ref('players/' + playerId).update({
            money: money
        });
    }
    
    // حفظ بيانات اللاعب
    savePlayerData();
    
    // إظهار رسالة إكمال المهمة
    const taskCompleteEffect = document.createElement('div');
    taskCompleteEffect.className = 'taskCompleteEffect';
    taskCompleteEffect.innerHTML = `
        <div>تهانينا! لقد أكملت المهمة بنجاح!</div>
        <div class="rewardText">المكافأة: ${convertToCurrency(eventReward)}</div>
    `;
    
    document.getElementById('gameContainer').appendChild(taskCompleteEffect);
    
    // إزالة الرسالة بعد انتهاء الرسوم المتحركة
    setTimeout(() => {
        taskCompleteEffect.remove();
    }, 3000);
    
    // تحديث زر بدء المهمة
    document.getElementById('startEventButton').disabled = false;
    document.getElementById('startEventButton').textContent = 'بدء مهمة جديدة';
    
    // إخفاء إطار تقدم المهمة
    document.getElementById('eventProgressFrame').style.display = 'none';
}

// بدء مهمة جديدة
function startNewEvent() {
    // اختيار مهمة عشوائية
    const randomIndex = Math.floor(Math.random() * randomEvents.length);
    const selectedEvent = randomEvents[randomIndex];
    
    // تحديث متغيرات المهمة
    eventTitle = selectedEvent.title;
    eventDescription = selectedEvent.description;
    eventTarget = selectedEvent.target;
    eventReward = selectedEvent.reward;
    eventProgress = 0;
    
    // تحديث واجهة المستخدم
    document.getElementById('eventTitle').textContent = eventTitle;
    document.getElementById('eventDescription').textContent = eventDescription;
    document.getElementById('eventTarget').textContent = eventTarget.toLocaleString();
    document.getElementById('eventProgress').textContent = '0';
    document.getElementById('eventReward').textContent = convertToCurrency(eventReward);
    document.getElementById('eventProgressBar').style.width = '0%';
    
    // تعطيل زر بدء المهمة
    document.getElementById('startEventButton').disabled = true;
    document.getElementById('startEventButton').textContent = 'المهمة نشطة...';
    
    // تفعيل المهمة
    eventActive = true;
    
    // إظهار إطار تقدم المهمة
    document.getElementById('eventProgressFrame').style.display = 'block';
    document.getElementById('eventProgressTitle').textContent = eventTitle;
    document.getElementById('eventProgressText').textContent = `0 / ${eventTarget.toLocaleString()}`;
    document.getElementById('eventProgressBarFrameBar').style.width = '0%';
    document.getElementById('eventProgressReward').textContent = `المكافأة: ${convertToCurrency(eventReward)}`;
    
    // إعادة تعيين العدادات حسب نوع المهمة
    if (selectedEvent.type === "fruits") {
        fruitsCollected = 0;
    } else if (selectedEvent.type === "speed") {
        // سيتم تحديث التقدم في دالة updatePowerUps
    } else if (selectedEvent.type === "magnet") {
        // سيتم تحديث التقدم في دالة updatePowerUps
    }
    
    // حفظ بيانات اللاعب
    savePlayerData();
}

// حلقة اللعبة
function gameLoop() {
    if (!gameRunning || gamePaused) return;
    
    // زيادة عداد الإطارات للرسوم المتحركة
    animationFrame++;
    
    // مسح الشاشة
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // حساب موضع الكاميرا (لجعل الدودة في منتصف الشاشة)
    const head = worm.segments[0];
    const cameraX = head.x - canvas.width / 2;
    const cameraY = head.y - canvas.height / 2;
    
    // رسم الخلفية
    drawBackground(cameraX, cameraY);
    
    // تحديث الدودة
    worm.update();
    
    // تحديث مؤشرات القوى الخاصة
    updatePowerUps();
    
    // تحديث ورسم الفواكه
    fruits.forEach(fruit => {
        fruit.update();
        fruit.draw(cameraX, cameraY);
        
        // التحقق من تصادم الدودة مع الفاكهة
        if (fruit.checkCollision(worm)) {
            // حساب المضاعف العشوائي
            const randomMultiplier = Math.random();
            let multiplier = 1;
            
            if (randomMultiplier < 0.05) { // 5% chance for X60000
                multiplier = 60000;
            } else if (randomMultiplier < 0.1) { // 5% chance for X19000
                multiplier = 19000;
            } else if (randomMultiplier < 0.2) { // 10% chance for X25000
                multiplier = 25000;
            } else if (randomMultiplier < 0.4) { // 20% chance for X100000
                multiplier = 100000;
            } else if (randomMultiplier < 0.7) { // 30% chance for X1200000
                multiplier = 1200000;
            } else { // 30% chance for X300000
                multiplier = 300000;
            }
            
            // تطبيق المضاعف الإضافي على المضاعف الأساسي
            // إذا كانت دودة NOOR، اضرب المضاعف في 5
            if (worm.isNoor) {
                multiplier *= 5;
            }
            
            const totalMultiplier = moneyMultiplier * multiplier;
            
            // زيادة النقاط مع مراعاة المضاعف
            const points = fruit.points * totalMultiplier;
            score += points;
            
            // زيادة الأموال مع مراعاة المضاعف
            const moneyGain = fruit.money * totalMultiplier;
            money += moneyGain;
            document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
            
            // جعل الدودة تنمو
            worm.grow(fruit.growthAmount);
            
            // إضافة الفاكهة إلى مسار الفواكه
            worm.addFruitToTrail(fruit);
            
            // إنشاء تأثير المضاعف
            const screenX = fruit.x - cameraX;
            const screenY = fruit.y - cameraY;
            
            createMultiplierEffect(screenX, screenY, multiplier);
            
            // إذا كان البوت نشطاً، أضف تأثير جمع البوت
            if (botActive) {
                createBotCollectEffect(screenX, screenY, `+${convertToCurrency(moneyGain)}`);
            }
            
            // إنشاء تأثير الجسيمات
            fruit.createParticles();
            
            // إعادة إنشاء الفاكهة في مكان جديد
            fruit.respawn();
            
            // تحديث تقدم مهمة الفواكه إذا كانت نشطة
            if (eventActive && randomEvents[0].type === "fruits") {
                fruitsCollected++;
                updateEventProgress(fruitsCollected);
            }
            
            // إرسال تحديث النقاط إلى Firebase
            if (playerId) {
                database.ref('players/' + playerId).update({
                    score: score,
                    money: money
                });
            }
            
            // التحقق من الوصول إلى النقاط المطلوبة للانتصار
            if (score >= 9999999999999999999999) {
                endGame();
            }
        }
    });
    
    // تحديث ورسم المشروبات
    powerUps.forEach(powerUp => {
        powerUp.update();
        powerUp.draw(cameraX, cameraY);
        
        // التحقق من تصادم الدودة مع المشروب
        if (powerUp.checkCollision(worm)) {
            // تفعيل تأثير المشروب
            powerUp.activate();
            
            // تحديث تقدم مهمة المشروبات إذا كانت نشطة
            if (eventActive && randomEvents[0].type === "powerups") {
                updateEventProgress(eventProgress + 1);
            }
            
            // إذا كان البوت نشطاً، أضف تأثير جمع البوت
            if (botActive) {
                const screenX = powerUp.x - cameraX;
                const screenY = powerUp.y - cameraY;
                createBotCollectEffect(screenX, screenY, `+${powerUp.name}`);
            }
            
            // إنشاء تأثير الجسيمات
            powerUp.createParticles();
            
            // إعادة إنشاء المشروب في مكان جديد
            powerUp.respawn();
        }
    });
    
    // تم إزالة التحقق من موت الدودة
    
    // رسم الدودة
    worm.draw(cameraX, cameraY);
    
    // رسم ديدان اللاعبين الآخرين
    Object.values(otherWorms).forEach(otherWorm => {
        otherWorm.draw(cameraX, cameraY);
    });
    
    // تحديث الخريطة المصغرة
    updateMinimap();
    
    // تحديث قائمة اللاعبين والترتيب
    updatePlayersList();
    
    // الاستمرار في حلقة اللعبة
    requestAnimationFrame(gameLoop);
}

// بدء اللعبة
function startGame() {
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('instructions').style.display = 'block';
    gameRunning = true;
    gamePaused = false;
    gameStarted = true;
    animationFrame = 0;
    useMouseControl = true;
    customCursor.style.display = 'block';
    
    // بدء مؤقت وقت اللعب
    startPlayTimer();
    
    initGame();
    gameLoop();
}

// إيقاف اللعبة مؤقتاً
function pauseGame() {
    if (!gameRunning) return;
    
    gamePaused = true;
    document.getElementById('pauseScore').textContent = convertToCurrency(money);
    document.getElementById('pauseLength').textContent = wormLength;
    document.getElementById('pauseScreen').style.display = 'flex';
    
    // حفظ بيانات اللاعب عند الإيقاف المؤقت
    savePlayerData();
    
    // حفظ وقت اللعب عند الإيقاف المؤقت
    saveUserPlayTime();
}

// استئناف اللعبة
function resumeGame() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('pauseScreen').style.display = 'none';
    gameLoop();
}

// فتح المتجر
function openShop() {
    if (!gameRunning) return;
    
    gamePaused = true;
    document.getElementById('currentScore').textContent = convertToCurrency(money);
    document.getElementById('shopScreen').style.display = 'flex';
    
    // تحديث حالة أزرار الشراء
    updateBuyButtons();
    updateUpgradeLevels();
}

// إغلاق المتجر
function closeShop() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('shopScreen').style.display = 'none';
    gameLoop();
}

// فتح شاشة SAM NOOR
function openSamNoor() {
    if (!gameRunning) return;
    
    gamePaused = true;
    
    // تحديث القيم الحالية في الشاشة
    document.getElementById('currentLengthValue').textContent = wormLength;
    document.getElementById('currentScoreValue').textContent = convertToCurrency(money);
    document.getElementById('targetLengthValue').textContent = wormLength;
    document.getElementById('targetScoreValue').textContent = convertToCurrency(money);
    
    // تحديث قيم المنزلقات
    document.getElementById('lengthSlider').value = wormLength;
    document.getElementById('scoreSlider').value = money;
    
    document.getElementById('samNoorScreen').style.display = 'flex';
}

// إغلاق شاشة SAM NOOR
function closeSamNoor() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('samNoorScreen').style.display = 'none';
    gameLoop();
}

// تطبيق ميزات SAM NOOR
function applySamNoorFeatures() {
    // الحصول على القيم من المنزلقات
    const targetLength = parseInt(document.getElementById('lengthSlider').value);
    const targetMoney = parseInt(document.getElementById('scoreSlider').value);
    
    // تطبيق تغيير طول الدودة
    if (targetLength > wormLength) {
        const growthAmount = targetLength - wormLength;
        worm.grow(growthAmount);
    }
    
    // تطبيق تغيير الأموال
    if (targetMoney > money) {
        money = targetMoney;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        
        // إرسال تحديث النقاط إلى Firebase
        if (playerId) {
            database.ref('players/' + playerId).update({
                money: money
            });
        }
    }
    
    // حفظ بيانات اللاعب
    savePlayerData();
    
    // إغلاق الشاشة
    closeSamNoor();
    
    // إظهار رسالة تأكيد
    const confirmationMessage = document.createElement('div');
    confirmationMessage.style.position = 'absolute';
    confirmationMessage.style.top = '50%';
    confirmationMessage.style.left = '50%';
    confirmationMessage.style.transform = 'translate(-50%, -50%)';
    confirmationMessage.style.backgroundColor = 'rgba(255, 235, 59, 0.9)';
    confirmationMessage.style.color = '#000';
    confirmationMessage.style.padding = '20px';
    confirmationMessage.style.borderRadius = '10px';
    confirmationMessage.style.fontSize = '24px';
    confirmationMessage.style.zIndex = '1000';
    confirmationMessage.textContent = 'تم تطبيق ميزات SAM NOOR بنجاح!';
    
    document.getElementById('gameContainer').appendChild(confirmationMessage);
    
    // إزالة الرسالة بعد 3 ثواني
    setTimeout(() => {
        confirmationMessage.remove();
    }, 3000);
}

// فتح شاشة الفعاليات
function openEvent() {
    if (!gameRunning) return;
    
    gamePaused = true;
    document.getElementById('eventScreen').style.display = 'flex';
    
    // تحديث معلومات المهمة الحالية
    document.getElementById('eventTitle').textContent = eventTitle;
    document.getElementById('eventDescription').textContent = eventDescription;
    document.getElementById('eventTarget').textContent = eventTarget.toLocaleString();
    document.getElementById('eventProgress').textContent = eventProgress.toLocaleString();
    document.getElementById('eventReward').textContent = convertToCurrency(eventReward);
    document.getElementById('eventProgressBar').style.width = `${(eventProgress / eventTarget) * 100}%`;
    
    // تحديث حالة زر بدء المهمة
    if (eventActive) {
        document.getElementById('startEventButton').disabled = true;
        document.getElementById('startEventButton').textContent = 'المهمة نشطة...';
    } else {
        document.getElementById('startEventButton').disabled = false;
        document.getElementById('startEventButton').textContent = 'بدء مهمة جديدة';
    }
}

// إغلاق شاشة الفعاليات
function closeEvent() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('eventScreen').style.display = 'none';
    gameLoop();
}

// فتح شاشة وقتي
function openMyTime() {
    if (!gameRunning) return;
    
    gamePaused = true;
    
    // تحديث واجهة وقتي
    updateMyTimeUI();
    
    document.getElementById('myTimeScreen').style.display = 'flex';
}

// إغلاق شاشة وقتي
function closeMyTime() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('myTimeScreen').style.display = 'none';
    gameLoop();
}

// فتح شاشة البوت
function openBot() {
    if (!gameRunning) return;
    
    gamePaused = true;
    document.getElementById('botScreen').style.display = 'flex';
}

// إغلاق شاشة البوت
function closeBot() {
    if (!gameRunning) return;
    
    gamePaused = false;
    document.getElementById('botScreen').style.display = 'none';
    gameLoop();
}

// تحديث حالة أزرار الشراء
function updateBuyButtons() {
    // تحديث زر شراء دودة علم فلسطين
    const buyPalestineButton = document.getElementById('buyPalestineWorm');
    if (money >= 50000000) {
        buyPalestineButton.disabled = false;
    } else {
        buyPalestineButton.disabled = true;
    }
    
    // تحديث زر شراء دودة التنين الناري
    const buyDragonButton = document.getElementById('buyDragonWorm');
    if (money >= 100000000) {
        buyDragonButton.disabled = false;
    } else {
        buyDragonButton.disabled = true;
    }
    
    // تحديث زر شراء دودة ذهبية
    const buyGoldenButton = document.getElementById('buyGoldenWorm');
    if (money >= 100000000000) { // B100 = 100,000,000,000
        buyGoldenButton.disabled = false;
    } else {
        buyGoldenButton.disabled = true;
    }
    
    // تحديث زر شراء دودة التنين الأزرق
    const buyBlueDragonButton = document.getElementById('buyBlueDragonWorm');
    if (money >= 250000000000) { // B250 = 250,000,000,000
        buyBlueDragonButton.disabled = false;
    } else {
        buyBlueDragonButton.disabled = true;
    }
    
    // تحديث زر شراء دودة NOOR
    const buyNoorButton = document.getElementById('buyNoorWorm');
    if (money >= 300000000000) { // B300 = 300,000,000,000
        buyNoorButton.disabled = false;
    } else {
        buyNoorButton.disabled = true;
    }
    
    // تحديث زر شراء مقلل السرعة
    const buySpeedReducerButton = document.getElementById('buySpeedReducer');
    if (money >= speedReducerCost) {
        buySpeedReducerButton.disabled = false;
    } else {
        buySpeedReducerButton.disabled = true;
    }
    
    // تحديث زر شراء البوت
    const buyBotButton = document.getElementById('buyBot');
    if (money >= botCost) {
        buyBotButton.disabled = false;
    } else {
        buyBotButton.disabled = true;
    }
    
    // تحديث زر تطوير المغناطيس
    const upgradeMagnetButton = document.getElementById('upgradeMagnet');
    const currentMagnetCost = magnetLevel < magnetUpgradeCosts.length ? magnetUpgradeCosts[magnetLevel] : 0;
    if (money >= currentMagnetCost && magnetLevel < 3) {
        upgradeMagnetButton.disabled = false;
    } else {
        upgradeMagnetButton.disabled = true;
    }
    
    // تحديث زر تطوير السرعة
    const upgradeSpeedButton = document.getElementById('upgradeSpeed');
    const currentSpeedCost = speedLevel < speedUpgradeCosts.length ? speedUpgradeCosts[speedLevel] : 0;
    if (money >= currentSpeedCost && speedLevel < 3) {
        upgradeSpeedButton.disabled = false;
    } else {
        upgradeSpeedButton.disabled = true;
    }
}

// تحديث مستويات التطوير في واجهة المتجر
function updateUpgradeLevels() {
    // تحديث مستويات المغناطيس
    for (let i = 1; i <= 3; i++) {
        const levelIndicator = document.getElementById(`magnetLevel${i}`);
        if (i <= magnetLevel) {
            levelIndicator.classList.add('active');
        } else {
            levelIndicator.classList.remove('active');
        }
    }
    
    // تحديث مستويات السرعة
    for (let i = 1; i <= 3; i++) {
        const levelIndicator = document.getElementById(`speedLevel${i}`);
        if (i <= speedLevel) {
            levelIndicator.classList.add('active');
        } else {
            levelIndicator.classList.remove('active');
        }
    }
    
    // عرض نص MAX-LEVEL عند الوصول لأعلى مستوى
    if (magnetLevel === 3) {
        document.getElementById('magnetMaxLevel').style.display = 'inline';
    } else {
        document.getElementById('magnetMaxLevel').style.display = 'none';
    }
    
    if (speedLevel === 3) {
        document.getElementById('speedMaxLevel').style.display = 'inline';
    } else {
        document.getElementById('speedMaxLevel').style.display = 'none';
    }
    
    // تحديث أسعار التطوير في واجهة المتجر
    if (magnetLevel < 3) {
        document.getElementById('magnetUpgradePrice').textContent = convertToCurrency(magnetUpgradeCosts[magnetLevel]);
    }
    
    if (speedLevel < 3) {
        document.getElementById('speedUpgradePrice').textContent = convertToCurrency(speedUpgradeCosts[speedLevel]);
    }
}

// شراء دودة علم فلسطين
function buyPalestineWorm() {
    if (money >= 50000000) {
        money -= 50000000;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تغيير نمط الدودة إلى دودة علم فلسطين
        worm.changeStyle('palestine');
        wormStyle = 'palestine';
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء دودة علم فلسطين بنجاح!';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء دودة التنين الناري
function buyDragonWorm() {
    if (money >= 100000000) {
        money -= 100000000;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تغيير نمط الدودة إلى دودة التنين الناري
        worm.changeStyle('dragon');
        wormStyle = 'dragon';
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء دودة التنين الناري بنجاح!';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء دودة ذهبية
function buyGoldenWorm() {
    if (money >= 100000000000) { // B100 = 100,000,000,000
        money -= 100000000000;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تغيير نمط الدودة إلى دودة ذهبية
        worm.changeStyle('golden');
        wormStyle = 'golden';
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء الدودة الذهبية بنجاح!';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء دودة التنين الأزرق
function buyBlueDragonWorm() {
    if (money >= 250000000000) { // B250 = 250,000,000,000
        money -= 250000000000;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تغيير نمط الدودة إلى دودة التنين الأزرق
        worm.changeStyle('blueDragon');
        wormStyle = 'blueDragon';
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(33, 150, 243, 0.9)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء دودة التنين الأزرق الأسطوري بنجاح!';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء دودة NOOR
function buyNoorWorm() {
    if (money >= 300000000000) { // B300 = 300,000,000,000
        money -= 300000000000;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تغيير نمط الدودة إلى دودة NOOR
        worm.changeStyle('noor');
        wormStyle = 'noor';
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(76, 175, 80, 0.9)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء دودة NOOR بنجاح!';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء مقلل السرعة
function buySpeedReducer() {
    if (money >= speedReducerCost) {
        money -= speedReducerCost;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // زيادة عدد مرات استخدام ميزة تقليل السرعة
        speedReducerCount++;
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(244, 67, 54, 0.9)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء مقلل السرعة بنجاح! اضغط على أي دودة لتقليل سرعتها.';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// شراء البوت
function buyBot() {
    if (money >= botCost) {
        money -= botCost;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // تحديث حالة زر الشراء
        updateBuyButtons();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(156, 39, 176, 0.9)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        confirmationMessage.textContent = 'تم شراء البوت الذكي بنجاح! يمكنك تفعيله من زر BOT.';
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// تطوير المغناطيس
function upgradeMagnet() {
    const currentCost = magnetLevel < magnetUpgradeCosts.length ? magnetUpgradeCosts[magnetLevel] : 0;
    
    if (money >= currentCost && magnetLevel < 3) {
        money -= currentCost;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // زيادة مستوى المغناطيس
        magnetLevel++;
        
        // تحديث حالة زر التطوير ومؤشرات المستوى
        updateBuyButtons();
        updateUpgradeLevels();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        
        if (magnetLevel === 3) {
            confirmationMessage.textContent = 'تم تطوير المغناطيس إلى أقصى مستوى (MAX-LEVEL)!';
        } else {
            confirmationMessage.textContent = `تم تطوير المغناطيس إلى المستوى ${magnetLevel}!`;
        }
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// تطوير السرعة
function upgradeSpeed() {
    const currentCost = speedLevel < speedUpgradeCosts.length ? speedUpgradeCosts[speedLevel] : 0;
    
    if (money >= currentCost && speedLevel < 3) {
        money -= currentCost;
        document.getElementById('score').textContent = `العملات: ${convertToCurrency(money)}`;
        document.getElementById('currentScore').textContent = convertToCurrency(money);
        
        // زيادة مستوى السرعة
        speedLevel++;
        
        // تحديث سرعة الدودة إذا كان مشروب السرعة نشطاً
        if (speedActive) {
            worm.updateSpeed();
        }
        
        // تحديث حالة زر التطوير ومؤشرات المستوى
        updateBuyButtons();
        updateUpgradeLevels();
        
        // حفظ بيانات اللاعب
        savePlayerData();
        
        // إظهار رسالة تأكيد
        const confirmationMessage = document.createElement('div');
        confirmationMessage.style.position = 'absolute';
        confirmationMessage.style.top = '50%';
        confirmationMessage.style.left = '50%';
        confirmationMessage.style.transform = 'translate(-50%, -50%)';
        confirmationMessage.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        confirmationMessage.style.color = 'white';
        confirmationMessage.style.padding = '20px';
        confirmationMessage.style.borderRadius = '10px';
        confirmationMessage.style.fontSize = '24px';
        confirmationMessage.style.zIndex = '1000';
        
        if (speedLevel === 3) {
            confirmationMessage.textContent = 'تم تطوير السرعة إلى أقصى مستوى (MAX-LEVEL)!';
        } else {
            confirmationMessage.textContent = `تم تطوير السرعة إلى المستوى ${speedLevel}!`;
        }
        
        document.getElementById('gameContainer').appendChild(confirmationMessage);
        
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            confirmationMessage.remove();
        }, 3000);
    }
}

// نهاية اللعبة
function endGame() {
    gamePaused = true;
    document.getElementById('endScreen').style.display = 'flex';
}

// إعادة تشغيل اللعبة
function restartGame() {
    document.getElementById('endScreen').style.display = 'none';
    startGame();
}

// دالة لحذف جميع المستخدمين ما عدا SAMER
function deleteAllUsersExceptSamer() {
    // الحصول على جميع المستخدمين من قاعدة البيانات
    database.ref('players').once('value', (snapshot) => {
        const playersData = snapshot.val();
        
        if (playersData) {
            Object.keys(playersData).forEach(userId => {
                const player = playersData[userId];
                
                // التحقق إذا كان اسم المستخدم ليس "SAMER"
                if (player.name !== "SAMER") {
                    // حذف المستخدم من قاعدة البيانات
                    database.ref('players/' + userId).remove()
                        .then(() => {
                            console.log(`تم حذف المستخدم ${player.name} من قاعدة البيانات`);
                        })
                        .catch((error) => {
                            console.error(`خطأ في حذف المستخدم ${player.name}:`, error);
                        });
                }
            });
        }
    }).catch((error) => {
        console.error("خطأ في جلب بيانات المستخدمين:", error);
    });
}

// دالة لتسجيل خروج اللاعب فقط (بدون حذف)
function logoutUser() {
    if (playerId) {
        // تحديث حالة اللاعب إلى غير متصل
        database.ref('players/' + playerId).update({
            online: false
        }).then(() => {
            console.log(`تم تسجيل خروج المستخدم ${playerName} بنجاح`);
            
            // إعادة توجيه المستخدم إلى صفحة تسجيل الدخول
            document.getElementById('gameContainer').style.display = 'none';
            document.getElementById('loginScreen').style.display = 'flex';
            
            // إعادة تعيين متغيرات اللاعب
            playerId = '';
            playerName = '';
            players = {};
            otherWorms = {};
            
            // إيقاف اللعبة
            gameRunning = false;
            gamePaused = false;
            
            // إيقاف مؤقت وقت اللعب
            stopPlayTimer();
        })
        .catch((error) => {
            console.error("خطأ في تحديث حالة المستخدم:", error);
        });
    }
}

// تسجيل الدخول
function login() {
    const username = document.getElementById('usernameInput').value.trim();
    
    if (!username) {
        document.getElementById('loginError').textContent = 'الرجاء إدخال اسم مستخدم';
        return;
    }
    
    // التحقق من أن الاسم لا يحتوي على أرقام فقط
    if (/^\d+$/.test(username)) {
        document.getElementById('loginError').textContent = 'الاسم يجب أن يحتوي على حروف، ليس أرقام فقط';
        return;
    }
    
    // === بداية الكود الجديد للتحقق من الاسم المكرر ===
    database.ref('players').orderByChild('name').equalTo(username).once('value', (snapshot) => {
        const usersWithSameName = snapshot.val();
        
        let nameIsTaken = false;
        if (usersWithSameName) {
            // المرور على كل المستخدمين الذين وجدناهم بنفس الاسم
            Object.keys(usersWithSameName).forEach(userId => {
                const userData = usersWithSameName[userId];
                // إذا كان أي منهم متصلاً حالياً، فإن الاسم محجوز
                if (userData.online === true) {
                    nameIsTaken = true;
                }
            });
        }

        // إذا كان الاسم محجوزاً بالفعل، أظهر رسالة خطأ وتوقف
        if (nameIsTaken) {
            document.getElementById('loginError').textContent = 'اسم المستخدم هذا مستخدم بالفعل. الرجاء اختيار اسم آخر.';
            return; // أوقف تنفيذ الدالة هنا
        }
        
        // === نهاية الكود الجديد للتحقق من الاسم المكرر ===

        // إذا لم يتم العثور على اسم مطابق أو كان الاسم غير مستخدم حالياً، استمر مع عملية تسجيل الدخول
        // إنشاء معرف فريد للاعب
        playerId = 'player_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        playerName = username;
        
        // تحديث وقت آخر دخول
        lastLoginTime = Date.now();
        
        // حفظ بيانات اللاعب في Firebase
        database.ref('players/' + playerId).set({
            name: playerName,
            x: mapWidth / 2,
            y: mapHeight / 2,
            direction: { x: 1, y: 0 },
            segments: 5,
            style: 'normal',
            color: '#FF5722',
            score: 0,
            money: 0,
            online: true // تعيين الحالة إلى متصل عند تسجيل الدخول
        }).then(() => {
            // بعد حفظ بيانات اللاعب بنجاح، أضف مستمع لتحديثات اللاعبين
            database.ref('players').on('value', (snapshot) => {
                const playersData = snapshot.val();
                players = {};
                otherWorms = {};
                
                if (playersData) {
                    Object.keys(playersData).forEach(id => {
                        // قم بتضمين جميع اللاعبين في القائمة، سواء كانوا متصلين أم لا
                        if (id !== playerId) {
                            players[id] = playersData[id];
                            
                            // إنشاء دودة للاعب الآخر فقط إذا كان متصلاً
                            if (playersData[id].online && !otherWorms[id]) {
                                otherWorms[id] = new Worm(false, playersData[id].color, playersData[id].style, id);
                            }
                            
                            // تحديث موقع دودة اللاعب الآخر إذا كان متصلاً
                            if (otherWorms[id] && playersData[id].online) {
                                otherWorms[id].segments = [];
                                
                                // إضافة الرأس
                                otherWorms[id].segments.push({
                                    x: playersData[id].x,
                                    y: playersData[id].y
                                });
                                
                                // إضافة باقي الأجزاء
                                for (let i = 1; i < playersData[id].segments; i++) {
                                    otherWorms[id].segments.push({
                                        x: playersData[id].x - i * otherWorms[id].segmentSize,
                                        y: playersData[id].y
                                    });
                                }
                                
                                // تحديث اتجاه الدودة
                                otherWorms[id].direction = playersData[id].direction;
                                
                                // تحديث سرعة الدودة
                                if (playersData[id].speed) {
                                    otherWorms[id].speed = playersData[id].speed;
                                }
                            } else if (!playersData[id].online && otherWorms[id]) {
                                // إذا أصبح اللاعب غير متصل، قم بإزالة دودته من العرض
                                delete otherWorms[id];
                            }
                        }
                    });
                }
                
                // تحديث قائمة اللاعبين
                updatePlayersList();
            });
            
            // تحميل بيانات اللاعب المحفوظة
            loadPlayerData();
            
            // إغلاق شاشة تسجيل الدخول
            document.getElementById('loginScreen').style.display = 'none';
            
            // عرض شاشة البدء
            document.getElementById('startScreen').style.display = 'flex';
        }).catch((error) => {
            console.error("خطأ في حفظ بيانات اللاعب:", error);
            document.getElementById('loginError').textContent = 'حدث خطأ أثناء إنشاء الحساب. يرجى المحاولة مرة أخرى.';
        });
    }).catch((error) => {
        console.error("خطأ في التحقق من اسم المستخدم:", error);
        document.getElementById('loginError').textContent = 'حدث خطأ أثناء التحقق من اسم المستخدم. يرجى المحاولة مرة أخرى.';
    });
}

// دالة الخروج من اللعبة
function exitGame() {
    // حفظ بيانات اللاعب قبل الخروج
    savePlayerData();
    
    // حفظ وقت اللعب قبل الخروج
    saveUserPlayTime();
    
    // إظهار رسالة تأكيد الخروج
    document.getElementById('exitConfirmation').style.display = 'flex';
}

// دالة تأكيد الخروج
function confirmExit() {
    // تحديث حالة اللاعب إلى غير متصل فقط (لا تحذفه)
    if (playerId) {
        database.ref('players/' + playerId).update({
            online: false
        }).then(() => {
            console.log(`تم تسجيل خروج ${playerName} بنجاح.`);
            // إعادة توجيه المستخدم إلى صفحة أخرى أو إغلاق الصفحة
            window.location.href = 'about:blank';
        }).catch((error) => {
            console.error("خطأ في تحديث حالة المستخدم عند الخروج:", error);
            window.location.href = 'about:blank';
        });
    } else {
        window.location.href = 'about:blank';
    }
}

// دالة إلغاء الخروج
function cancelExit() {
    document.getElementById('exitConfirmation').style.display = 'none';
    
    // استئناف اللعبة إذا كانت تعمل
    if (gameRunning) {
        gamePaused = false;
        gameLoop();
    }
}

// أحداث لوحة المفاتيح
document.addEventListener('keydown', (e) => {
    if (!gameRunning || gamePaused) return;
    
    switch(e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            useMouseControl = false;
            worm.changeDirection(0, -1);
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            useMouseControl = false;
            worm.changeDirection(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            useMouseControl = false;
            worm.changeDirection(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            useMouseControl = false;
            worm.changeDirection(1, 0);
            break;
        case ' ': // مفتاح المسافة للإيقاف المؤقت
            pauseGame();
            break;
    }
});

// أحداث الماوس
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // تحديث موقع المؤشر المخصص
    customCursor.style.left = mouseX + 'px';
    customCursor.style.top = mouseY + 'px';
    
    // إذا كانت اللعبة تعمل ولم يتم إيقافها مؤقتاً، استخدم التحكم بالماوس
    if (gameRunning && !gamePaused && useMouseControl) {
        // حساب موضع رأس الدودة على الشاشة
        const head = worm.segments[0];
        const cameraX = head.x - canvas.width / 2;
        const cameraY = head.y - canvas.height / 2;
        const screenX = head.x - cameraX;
        const screenY = head.y - cameraY;
        
        // حساب اتجاه الماوس بالنسبة لرأس الدودة
        const dx = mouseX - screenX;
        const dy = mouseY - screenY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // تغيير اتجاه الدودة بناءً على موقع الماوس
        if (distance > 10) { // تجنب التغيرات الصغيرة جداً في الاتجاه
            worm.changeDirection(dx / distance, dy / distance);
        }
    }
});

// أحداث النقر بالماوس (لتقليل سرعة الدودة)
document.addEventListener('click', (e) => {
    if (!gameRunning || gamePaused || speedReducerCount <= 0) return;
    
    // تحويل موقع النقر إلى إحداثيات اللعبة
    const head = worm.segments[0];
    const cameraX = head.x - canvas.width / 2;
    const cameraY = head.y - canvas.height / 2;
    
    const clickX = cameraX + e.clientX;
    const clickY = cameraY + e.clientY;
    
    // التحقق من النقر على دودة أخرى
    Object.values(otherWorms).forEach(otherWorm => {
        const wormHead = otherWorm.segments[0];
        const dx = wormHead.x - clickX;
        const dy = wormHead.y - clickY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // إذا كان النقر ضمن نطاق دودة أخرى
        if (distance < otherWorm.consumptionRadius + 20) {
            // تقليل سرعة الدودة
            otherWorm.reduceSpeed();
            
            // تقليل عدد مرات استخدام ميزة تقليل السرعة
            speedReducerCount--;
            
            // تحديث حالة زر الشراء
            updateBuyButtons();
            
            // حفظ بيانات اللاعب
            savePlayerData();
        }
    });
});

// أحداث الأزرار
document.getElementById('startButton').addEventListener('click', startGame);
document.getElementById('pauseButton').addEventListener('click', pauseGame);
document.getElementById('resumeButton').addEventListener('click', resumeGame);
document.getElementById('shopButton').addEventListener('click', openShop);
document.getElementById('samNoorButton').addEventListener('click', openSamNoor);
document.getElementById('eventButton').addEventListener('click', openEvent);
document.getElementById('myTimeButton').addEventListener('click', openMyTime);
document.getElementById('exitButton').addEventListener('click', exitGame);
document.getElementById('botButton').addEventListener('click', openBot);
document.getElementById('closeShopButton').addEventListener('click', closeShop);
document.getElementById('closeSamNoorButton').addEventListener('click', closeSamNoor);
document.getElementById('closeEventButton').addEventListener('click', closeEvent);
document.getElementById('closeMyTimeButton').addEventListener('click', closeMyTime);
document.getElementById('closeMyTimeButton2').addEventListener('click', closeMyTime);
document.getElementById('closeBotButton').addEventListener('click', closeBot);
document.getElementById('applySamNoorFeatures').addEventListener('click', applySamNoorFeatures);
document.getElementById('startEventButton').addEventListener('click', startNewEvent);
document.getElementById('activateBotButton').addEventListener('click', activateBot);
document.getElementById('buyPalestineWorm').addEventListener('click', buyPalestineWorm);
document.getElementById('buyDragonWorm').addEventListener('click', buyDragonWorm);
document.getElementById('buyGoldenWorm').addEventListener('click', buyGoldenWorm);
document.getElementById('buyBlueDragonWorm').addEventListener('click', buyBlueDragonWorm);
document.getElementById('buyNoorWorm').addEventListener('click', buyNoorWorm);
document.getElementById('buySpeedReducer').addEventListener('click', buySpeedReducer);
document.getElementById('buyBot').addEventListener('click', buyBot);
document.getElementById('upgradeMagnet').addEventListener('click', upgradeMagnet);
document.getElementById('upgradeSpeed').addEventListener('click', upgradeSpeed);
document.getElementById('loginButton').addEventListener('click', login);
document.getElementById('restartButton').addEventListener('click', restartGame);
document.getElementById('confirmExitButton').addEventListener('click', confirmExit);
document.getElementById('cancelExitButton').addEventListener('click', cancelExit);

// أحداث منزلقات SAM NOOR
document.getElementById('lengthSlider').addEventListener('input', function() {
    const value = parseInt(this.value);
    document.getElementById('targetLengthValue').textContent = value;
});

document.getElementById('scoreSlider').addEventListener('input', function() {
    const value = parseInt(this.value);
    document.getElementById('targetScoreValue').textContent = convertToCurrency(value);
});

// أحداث التحكم بالموبايل
document.querySelectorAll('.controlButton').forEach(button => {
    button.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const direction = button.getAttribute('data-direction');
        useMouseControl = false;
        
        switch(direction) {
            case 'up':
                worm.changeDirection(0, -1);
                break;
            case 'down':
                worm.changeDirection(0, 1);
                break;
            case 'left':
                worm.changeDirection(-1, 0);
                break;
            case 'right':
                worm.changeDirection(1, 0);
                break;
        }
    });
});

// أحداث اللمس للموبايل
document.addEventListener('touchmove', (e) => {
    if (!gameRunning || gamePaused) return;
    
    e.preventDefault();
    const touch = e.touches[0];
    const touchX = touch.clientX;
    const touchY = touch.clientY;
    
    // تحديث موقع المؤشر المخصص
    customCursor.style.left = touchX + 'px';
    customCursor.style.top = touchY + 'px';
    
    // إذا كانت اللعبة تعمل ولم يتم إيقافها مؤقتاً، استخدم التحكم باللمس
    if (gameRunning && !gamePaused && useMouseControl) {
        // حساب موضع رأس الدودة على الشاشة
        const head = worm.segments[0];
        const cameraX = head.x - canvas.width / 2;
        const cameraY = head.y - canvas.height / 2;
        const screenX = head.x - cameraX;
        const screenY = head.y - cameraY;
        
        // حساب اتجاه اللمس بالنسبة لرأس الدودة
        const dx = touchX - screenX;
        const dy = touchY - screenY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // تغيير اتجاه الدودة بناءً على موقع اللمس
        if (distance > 10) { // تجنب التغيرات الصغيرة جداً في الاتجاه
            worm.changeDirection(dx / distance, dy / distance);
        }
    }
});

// أحداث النقر باللمس (لتقليل سرعة الدودة)
document.addEventListener('touchstart', (e) => {
    if (!gameRunning || gamePaused || speedReducerCount <= 0) return;
    
    const touch = e.touches[0];
    const touchX = touch.clientX;
    const touchY = touch.clientY;
    
    // تحويل موقع اللمس إلى إحداثيات اللعبة
    const head = worm.segments[0];
    const cameraX = head.x - canvas.width / 2;
    const cameraY = head.y - canvas.height / 2;
    
    const clickX = cameraX + touchX;
    const clickY = cameraY + touchY;
    
    // التحقق من النقر على دودة أخرى
    Object.values(otherWorms).forEach(otherWorm => {
        const wormHead = otherWorm.segments[0];
        const dx = wormHead.x - clickX;
        const dy = wormHead.y - clickY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // إذا كان النقر ضمن نطاق دودة أخرى
        if (distance < otherWorm.consumptionRadius + 20) {
            // تقليل سرعة الدودة
            otherWorm.reduceSpeed();
            
            // تقليل عدد مرات استخدام ميزة تقليل السرعة
            speedReducerCount--;
            
            // تحديث حالة زر الشراء
            updateBuyButtons();
            
            // حفظ بيانات اللاعب
            savePlayerData();
        }
    });
});

// تعديل حجم اللعبة عند تغيير حجم النافذة
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// عند إغلاق الصفحة، قم بتحديث حالة اللاعب إلى غير متصل فقط
window.addEventListener('beforeunload', () => {
    if (playerId) {
        // تحديث حالة اللاعب إلى غير متصل
        database.ref('players/' + playerId).update({
            online: false
        });
        
        // حفظ بيانات اللاعب قبل الخروج
        savePlayerData();
        
        // حفظ وقت اللعب قبل الخروج
        saveUserPlayTime();
    }
});

// التعامل مع انقطاع الاتصال
window.addEventListener('offline', () => {
    console.log("انقطع الاتصال بالإنترنت");
    // إظهار رسالة للمستخدم
    const offlineMessage = document.createElement('div');
    offlineMessage.style.position = 'absolute';
    offlineMessage.style.top = '20px';
    offlineMessage.style.left = '50%';
    offlineMessage.style.transform = 'translateX(-50%)';
    offlineMessage.style.backgroundColor = 'rgba(244, 67, 54, 0.9)';
    offlineMessage.style.color = 'white';
    offlineMessage.style.padding = '10px 20px';
    offlineMessage.style.borderRadius = '5px';
    offlineMessage.style.fontSize = '16px';
    offlineMessage.style.zIndex = '1000';
    offlineMessage.textContent = 'انقطع الاتصال بالإنترنت. يتم حفظ تقدمك محلياً.';
    
    document.getElementById('gameContainer').appendChild(offlineMessage);
    
    // إزالة الرسالة بعد 5 ثواني
    setTimeout(() => {
        offlineMessage.remove();
    }, 5000);
});

// التعامل مع استعادة الاتصال
window.addEventListener('online', () => {
    console.log("تم استعادة الاتصال بالإنترنت");
    
    // إظهار رسالة للمستخدم
    const onlineMessage = document.createElement('div');
    onlineMessage.style.position = 'absolute';
    onlineMessage.style.top = '20px';
    onlineMessage.style.left = '50%';
    onlineMessage.style.transform = 'translateX(-50%)';
    onlineMessage.style.backgroundColor = 'rgba(76, 175, 80, 0.9)';
    onlineMessage.style.color = 'white';
    onlineMessage.style.padding = '10px 20px';
    onlineMessage.style.borderRadius = '5px';
    onlineMessage.style.fontSize = '16px';
    onlineMessage.style.zIndex = '1000';
    onlineMessage.textContent = 'تم استعادة الاتصال بالإنترنت. جاري مزامنة تقدمك...';
    
    document.getElementById('gameContainer').appendChild(onlineMessage);
    
    // محاولة تحميل البيانات المحفوظة محلياً ومزامنتها مع Firebase
    const localData = localStorage.getItem('playerData_' + playerId);
    if (localData) {
        try {
            const parsedData = JSON.parse(localData);
            
            // مزامنة البيانات مع Firebase
            database.ref('playerData/' + playerId).set(parsedData)
                .then(() => {
                    console.log("تمت مزامنة بيانات اللاعب مع Firebase بنجاح");
                    // إزالة البيانات من التخزين المحلي بعد المزامنة
                    localStorage.removeItem('playerData_' + playerId);
                    
                    // تحديث الرسالة
                    onlineMessage.textContent = 'تم استعادة الاتصال بالإنترنت. تمت مزامنة تقدمك بنجاح!';
                    
                    // إزالة الرسالة بعد 3 ثواني
                    setTimeout(() => {
                        onlineMessage.remove();
                    }, 3000);
                })
                .catch((error) => {
                    console.error("خطأ في مزامنة بيانات اللاعب مع Firebase:", error);
                    onlineMessage.textContent = 'تم استعادة الاتصال بالإنترنت. حدث خطأ أثناء المزامنة.';
                    
                    // إزالة الرسالة بعد 5 ثواني
                    setTimeout(() => {
                        onlineMessage.remove();
                    }, 5000);
                });
        } catch (e) {
            console.error("خطأ في تحليل البيانات المحفوظة محلياً:", e);
            onlineMessage.textContent = 'تم استعادة الاتصال بالإنترنت. حدث خطأ أثناء المزامنة.';
            
            // إزالة الرسالة بعد 5 ثواني
            setTimeout(() => {
                onlineMessage.remove();
            }, 5000);
        }
    } else {
        // إزالة الرسالة بعد 3 ثواني
        setTimeout(() => {
            onlineMessage.remove();
        }, 3000);
    }
});

// التحقق مما إذا كان الجهاز جهاز محمول
function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// إذا كان الجهاز جهاز محمول، قم بإخفاء المؤشر المخصص
if (isMobile()) {
    customCursor.style.display = 'none';
}

// عند تحميل الصفحة، قم بحذف جميع المستخدمين ما عدا SAMER
window.addEventListener('load', () => {
    deleteAllUsersExceptSamer();
});