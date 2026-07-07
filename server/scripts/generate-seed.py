#!/usr/bin/env python3
"""
从 video-map.json 生成新的 seed.ts 单词数据。
每个音标使用网站的 3 个单词（含音频 URL）+ IPA 音标 + position。
"""

import json
from pathlib import Path
import sys

SCRIPT_DIR = Path(__file__).resolve().parent
with open(SCRIPT_DIR / "video-map.json") as f:
    lines = [l for l in f if not l.strip().startswith("#")]
    site_data = json.loads("\n".join(lines))

# 非标准符号映射
SYMBOL_MAP = {
    "/∫/": "/ʃ/",
    "/t∫/": "/tʃ/",
    # Reverse lookups (standard → site)
    "/ʃ/": "/∫/",
    "/tʃ/": "/t∫/",
    # Site uses ASCII 'g' not IPA 'ɡ'
    "/g/": "/g/",
}

# ─── 单词元数据 ───
# word → (meaning, emoji, phonetic, {phoneme_symbol: position})
WORD_META = {
    # /iː/
    "bee":      ("蜜蜂", "🐝", "/biː/",     {"/iː/": 1}),
    "we":       ("我们", "👥", "/wiː/",     {"/iː/": 1}),
    "read":     ("阅读", "📖", "/riːd/",    {"/iː/": 2, "/r/": 0}),
    # /ɪ/
    "little":   ("小的", "🤏", "/ˈlɪt.əl/", {"/ɪ/": 1}),
    "sit":      ("坐", "🪑", "/sɪt/",       {"/ɪ/": 1, "/s/": 0}),
    "fish":     ("鱼", "🐟", "/fɪʃ/",       {"/ɪ/": 1, "/f/": 0, "/ʃ/": 2}),
    # /e/
    "bed":      ("床", "🛏️", "/bed/",       {"/e/": 1, "/b/": 0, "/d/": 2}),
    "red":      ("红色", "🔴", "/red/",      {"/e/": 1}),
    "egg":      ("鸡蛋", "🥚", "/eɡ/",       {"/e/": 0, "/g/": 2}),
    # /æ/
    "mass":     ("大量", "📦", "/mæs/",      {"/æ/": 1}),
    "ant":      ("蚂蚁", "🐜", "/ænt/",      {"/æ/": 0}),
    "lamb":     ("羊羔", "🐑", "/læm/",      {"/æ/": 1}),
    # /ʌ/
    "cup":      ("杯子", "☕", "/kʌp/",       {"/ʌ/": 1, "/k/": 0, "/p/": 2}),
    "bus":      ("公交车", "🚌", "/bʌs/",    {"/ʌ/": 1, "/s/": 2}),
    "sun":      ("太阳", "☀️", "/sʌn/",      {"/ʌ/": 1}),
    # /ɑː/
    "mark":     ("标记", "✏️", "/mɑːk/",     {"/ɑː/": 2}),
    "shark":    ("鲨鱼", "🦈", "/ʃɑːk/",     {"/ɑː/": 2}),
    "father":   ("爸爸", "👨", "/ˈfɑː.ðər/", {"/ɑː/": 1}),
    # /ɒ/
    "dog":      ("狗", "🐕", "/dɒɡ/",        {"/ɒ/": 1, "/d/": 0}),
    "box":      ("盒子", "📦", "/bɒks/",      {"/ɒ/": 1}),
    "stop":     ("停止", "🛑", "/stɒp/",      {"/ɒ/": 2}),
    # /ɔː/
    "caught":   ("抓住", "🤚", "/kɔːt/",     {"/ɔː/": 2}),
    "walk":     ("走路", "🚶", "/wɔːk/",     {"/ɔː/": 1}),
    "board":    ("板子", "🪧", "/bɔːd/",     {"/ɔː/": 2}),
    # /ʊ/
    "book":     ("书", "📖", "/bʊk/",        {"/ʊ/": 1}),
    "good":     ("好的", "👍", "/ɡʊd/",      {"/ʊ/": 2}),
    "full":     ("满的", "🈵", "/fʊl/",      {"/ʊ/": 1}),
    # /uː/
    "cool":     ("酷", "😎", "/kuːl/",       {"/uː/": 1}),
    "rude":     ("粗鲁", "😤", "/ruːd/",     {"/uː/": 1}),
    "tooth":    ("牙齿", "🦷", "/tuːθ/",     {"/uː/": 2}),
    # /ɜː/
    "bird":     ("鸟", "🐦", "/bɜːd/",       {"/ɜː/": 2}),
    "word":     ("单词", "📝", "/wɜːd/",     {"/ɜː/": 2}),
    "work":     ("工作", "💼", "/wɜːk/",     {"/ɜː/": 2, "/w/": 0}),
    # /ə/
    "center":   ("中心", "🎯", "/ˈsen.tər/", {"/ə/": 4}),
    "panda":    ("熊猫", "🐼", "/ˈpæn.də/", {"/ə/": 4}),
    "actor":    ("演员", "🎭", "/ˈæk.tər/",  {"/ə/": 4}),
    # /eɪ/
    "wait":     ("等待", "⏳", "/weɪt/",     {"/eɪ/": 1}),
    "late":     ("迟到", "⏰", "/leɪt/",     {"/eɪ/": 1}),
    "hate":     ("讨厌", "😠", "/heɪt/",     {"/eɪ/": 1}),
    # /aɪ/
    "my":       ("我的", "🙋", "/maɪ/",      {"/aɪ/": 1}),
    "why":      ("为什么", "❓", "/waɪ/",    {"/aɪ/": 2}),
    "write":    ("写", "✍️", "/raɪt/",       {"/aɪ/": 2, "/r/": 0}),
    # /ɔɪ/
    "noise":    ("噪音", "📢", "/nɔɪz/",     {"/ɔɪ/": 0}),
    "point":    ("点", "📍", "/pɔɪnt/",      {"/ɔɪ/": 0}),
    "oil":      ("油", "🛢️", "/ɔɪl/",       {"/ɔɪ/": 0}),
    # /əʊ/
    "pose":     ("姿势", "🧘", "/pəʊz/",     {"/əʊ/": 1}),
    "mode":     ("模式", "🔘", "/məʊd/",     {"/əʊ/": 1}),
    "know":     ("知道", "🧠", "/nəʊ/",      {"/əʊ/": 1}),
    # /aʊ/
    "mouse":    ("老鼠", "🐭", "/maʊs/",     {"/aʊ/": 0}),
    "town":     ("城镇", "🏘️", "/taʊn/",    {"/aʊ/": 1}),
    "cloud":    ("云", "☁️", "/klaʊd/",     {"/aʊ/": 2}),
    # /ɪə/
    "beer":     ("啤酒", "🍺", "/bɪər/",     {"/ɪə/": 1}),
    "mere":     ("仅仅", "🤏", "/mɪər/",     {"/ɪə/": 1}),
    "deer":     ("鹿", "🦌", "/dɪər/",      {"/ɪə/": 1}),
    # /eə/
    "bear":     ("熊", "🐻", "/beər/",       {"/eə/": 1}),
    "wear":     ("穿", "👗", "/weər/",       {"/eə/": 1}),
    "fare":     ("车费", "💰", "/feər/",     {"/eə/": 1}),
    # /ʊə/
    "poor":     ("贫穷", "🪙", "/pʊər/",     {"/ʊə/": 1}),
    "tour":     ("旅游", "🧳", "/tʊər/",     {"/ʊə/": 1}),
    "pure":     ("纯净", "💧", "/pjʊər/",    {"/ʊə/": 1}),
    # /p/
    "sip":      ("小口喝", "🥤", "/sɪp/",    {"/p/": 2}),
    "put":      ("放", "👇", "/pʊt/",        {"/p/": 0}),
    # cup already defined under /ʌ/
    # /b/
    "bread":    ("面包", "🍞", "/bred/",     {"/b/": 0}),
    "club":     ("俱乐部", "🏛️", "/klʌb/",   {"/b/": 3}),
    "lab":      ("实验室", "🧪", "/læb/",   {"/b/": 2}),
    # /t/
    "tomorrow": ("明天", "📅", "/təˈmɒr.əʊ/", {"/t/": 0}),
    "today":    ("今天", "📆", "/təˈdeɪ/",   {"/t/": 0}),
    "top":      ("顶部", "🔝", "/tɒp/",      {"/t/": 0}),
    # /d/
    "card":     ("卡片", "🃏", "/kɑːd/",     {"/d/": 3, "/k/": 0}),
    # dog, bed already defined
    # /k/
    "cat":      ("猫", "🐱", "/kæt/",        {"/k/": 0}),
    # cup, card already defined
    # /g/
    "dig":      ("挖", "⛏️", "/dɪɡ/",        {"/g/": 2}),
    "gate":     ("大门", "🚪", "/ɡeɪt/",     {"/g/": 0}),
    # egg already defined
    # /f/
    "free":     ("自由", "🕊️", "/friː/",     {"/f/": 0}),
    "floor":    ("地板", "🪵", "/flɔːr/",    {"/f/": 0}),
    # fish already defined
    # /v/
    "very":     ("非常", "💯", "/ˈver.i/",   {"/v/": 0}),
    "dove":     ("鸽子", "🕊️", "/dʌv/",      {"/v/": 2}),
    "ever":     ("曾经", "⏮️", "/ˈev.ər/",   {"/v/": 1}),
    # /θ/
    "path":     ("小路", "🛤️", "/pɑːθ/",     {"/θ/": 2}),
    "think":    ("思考", "🤔", "/θɪŋk/",     {"/θ/": 0}),
    "math":     ("数学", "🧮", "/mæθ/",      {"/θ/": 2}),
    # /ð/
    "they":     ("他们", "👫", "/ðeɪ/",      {"/ð/": 0}),
    "those":    ("那些", "👉", "/ðəʊz/",     {"/ð/": 0}),
    "other":    ("其他", "🔀", "/ˈʌð.ər/",   {"/ð/": 2}),
    # /s/
    "nice":     ("好的", "👍", "/naɪs/",     {"/s/": 2}),
    # bus, sit already defined
    # /z/
    "seize":    ("抓住", "✊", "/siːz/",      {"/z/": 3}),
    "zero":     ("零", "0️⃣", "/ˈzɪə.rəʊ/",  {"/z/": 0}),
    "size":     ("尺寸", "📏", "/saɪz/",     {"/z/": 2}),
    # /ʃ/
    "ship":     ("船", "🚢", "/ʃɪp/",        {"/ʃ/": 0}),
    "shirt":    ("衬衫", "👕", "/ʃɜːt/",     {"/ʃ/": 0}),
    # fish already defined
    # /ʒ/
    "decision":   ("决定", "🤔", "/dɪˈsɪʒ.ən/",       {"/ʒ/": 6}),
    "television": ("电视", "📺", "/ˈtel.ɪ.vɪʒ.ən/",   {"/ʒ/": 8}),
    "leisure":    ("休闲", "🏖️", "/ˈleʒ.ər/",         {"/ʒ/": 4}),
    # /h/
    "hut":      ("小屋", "🛖", "/hʌt/",       {"/h/": 0}),
    "hello":    ("你好", "👋", "/həˈləʊ/",   {"/h/": 0}),
    "home":     ("家", "🏠", "/həʊm/",       {"/h/": 0}),
    # /tʃ/
    "chick":    ("小鸡", "🐤", "/tʃɪk/",     {"/tʃ/": 0}),
    "coach":    ("教练", "👨‍🏫", "/kəʊtʃ/",  {"/tʃ/": 3}),
    "rich":     ("富有", "💎", "/rɪtʃ/",     {"/tʃ/": 2}),
    # /dʒ/
    "jam":      ("果酱", "🍯", "/dʒæm/",     {"/dʒ/": 0}),
    "bridge":   ("桥", "🌉", "/brɪdʒ/",      {"/dʒ/": 4}),
    "July":     ("七月", "📅", "/dʒʊˈlaɪ/",  {"/dʒ/": 0}),
    # /m/
    "smart":    ("聪明", "🧠", "/smɑːt/",    {"/m/": 1}),
    "move":     ("移动", "🚚", "/muːv/",     {"/m/": 0}),
    "mud":      ("泥巴", "🟤", "/mʌd/",      {"/m/": 0}),
    # /n/
    "no":       ("不", "🚫", "/nəʊ/",        {"/n/": 0}),
    "hunt":     ("打猎", "🏹", "/hʌnt/",     {"/n/": 2}),
    "find":     ("找到", "🔍", "/faɪnd/",    {"/n/": 2}),
    # /ŋ/
    "spring":   ("春天", "🌸", "/sprɪŋ/",    {"/ŋ/": 5}),
    "sing":     ("唱歌", "🎤", "/sɪŋ/",      {"/ŋ/": 2}),
    "ink":      ("墨水", "🖋️", "/ɪŋk/",     {"/ŋ/": 1}),
    # /l/
    "line":     ("线", "📏", "/laɪn/",       {"/l/": 0}),
    "pool":     ("泳池", "🏊", "/puːl/",     {"/l/": 3}),
    "alive":    ("活着", "💚", "/əˈlaɪv/",   {"/l/": 2}),
    # /r/
    "grass":    ("草地", "🌿", "/ɡrɑːs/",    {"/r/": 1}),
    # read, write already defined
    # /j/
    "yell":     ("喊叫", "📣", "/jel/",      {"/j/": 0}),
    "yak":      ("牦牛", "🐃", "/jæk/",      {"/j/": 0}),
    "youth":    ("青年", "🧑", "/juːθ/",     {"/j/": 0}),
    # /w/
    "wood":     ("木头", "🪵", "/wʊd/",      {"/w/": 0}),
    "what":     ("什么", "❓", "/wɒt/",      {"/w/": 0}),
    # work already defined
    # /dr/
    "dress":    ("裙子", "👗", "/dres/",     {"/dr/": 0}),
    "drink":    ("喝", "🥤", "/drɪŋk/",      {"/dr/": 0}),
    "dream":    ("梦", "💭", "/driːm/",      {"/dr/": 0}),
    # /tr/
    "track":    ("轨道", "🛤️", "/træk/",     {"/tr/": 0}),
    "tree":     ("树", "🌳", "/triː/",       {"/tr/": 0}),
    "trill":    ("颤音", "🎵", "/trɪl/",     {"/tr/": 0}),
    # /ts/
    "eats":     ("吃", "🍽️", "/iːts/",      {"/ts/": 2}),
    "cats":     ("猫群", "🐱", "/kæts/",     {"/ts/": 2}),
    "gifts":    ("礼物", "🎁", "/ɡɪfts/",    {"/ts/": 4}),
    # /dz/
    "beds":     ("床铺", "🛏️", "/bedz/",     {"/dz/": 2}),
    "adds":     ("增加", "➕", "/ædz/",      {"/dz/": 2}),
    "friends":  ("朋友", "👫", "/frendz/",   {"/dz/": 6}),
}

# ─── 音标元数据 ───
OLD_PHONEMES = {
    "/iː/": (1, "long", "长元音 [i:] — 舌尖抵下齿，舌前部向硬腭抬起，嘴唇向两侧拉开",
             ["嘴角向两侧展开，呈微笑状","舌前部抬高靠近上颚","声音拉长，肌肉保持紧张","类似中文「衣」但更长更紧"]),
    "/ɪ/": (1, "short", "短元音 [ɪ] — 舌位比 /iː/ 略低，口腔肌肉放松，发音短促",
            ["口腔比 /iː/ 更放松","舌位略低于 /iː/","发音短促有力","类似中文「一」但更短更松"]),
    "/e/": (1, "short", "短元音 [e] — 舌尖抵下齿，舌前部稍抬起，开口中等",
            ["舌尖抵住下齿","舌前部微微抬起","开口度适中，不要太大","类似中文「诶」但更短"]),
    "/æ/": (2, "short", "短元音 [æ] — 舌尖抵下齿，舌前部压低，开口较大",
            ["嘴巴张大，上下齿间约两指宽","舌尖抵下齿，舌前部压低","嘴角向两侧拉开","类似中文「安」的前半部分但开口更大"]),
    "/ʌ/": (2, "short", "短元音 [ʌ] — 舌中部抬起，舌尖轻触下齿，口腔自然张开",
            ["口腔自然张开，放松","舌中部微微抬起","发音短促","类似中文「啊」但更短更靠后"]),
    "/ɑː/": (2, "long", "长元音 [ɑː] — 嘴巴张大，舌身压低后缩，发音拉长",
             ["嘴巴充分张大","舌身后缩，舌后部压低","声音拉长，从喉咙深处发出","类似医生检查喉咙时的「啊」"]),
    "/ɒ/": (2, "short", "短元音 [ɒ] — 嘴巴张大，舌后部压低，双唇收圆",
            ["嘴巴张大，双唇略收圆","舌后部压低并后缩","发音短促","类似中文「哦」但开口更大"]),
    "/ɔː/": (2, "long", "长元音 [ɔː] — 双唇收圆突出，舌后部抬起，发音拉长",
             ["双唇收圆并向前突出","舌后部向软腭抬起","声音拉长","类似中文「哦」但更长，嘴唇更圆更突出"]),
    "/ʊ/": (2, "short", "短元音 [ʊ] — 双唇收圆微突，舌后部抬起，发音短促",
            ["双唇收圆，微微突出","舌后部向软腭抬起","发音短促，肌肉放松","类似中文「屋」但更短更松"]),
    "/uː/": (1, "long", "长元音 [uː] — 双唇收圆突出，舌后部抬高，发音拉长",
             ["双唇收圆并充分突出","舌后部向软腭充分抬起","声音拉长，肌肉紧张","类似中文「乌」但更长更紧，嘴唇更突出"]),
    "/ɜː/": (3, "long", "长元音 [ɜː] — 舌中部抬起，嘴唇自然放松，发音拉长",
             ["嘴唇自然放松，不圆不扁","舌中部抬起至口腔中部","声音拉长","类似中文「饿」但舌位更高"]),
    "/ə/": (1, "short", "短元音 [ə] — 最放松的中央元音，舌头平放，嘴唇自然",
            ["整个口腔最放松的状态","舌头自然平放在口腔底部","嘴唇自然微张","发音极短极轻","类似中文「了」中的 e"]),
    "/eɪ/": (2, "diphthong", "双元音 [eɪ] — 从 /e/ 滑向 /ɪ/，类似字母 A 的发音",
             ["从 /e/ 的位置开始","平滑滑向 /ɪ/ 的位置","前长后短，前重后轻","类似中文「诶」拉长后收尾","嘴巴从开到合"]),
    "/aɪ/": (2, "diphthong", "双元音 [aɪ] — 从 /a/ 滑向 /ɪ/，类似字母 I 的发音",
             ["从张大嘴的 /a/ 开始","平滑滑向 /ɪ/","嘴巴从大到小","类似中文「爱」但起始位置更开"]),
    "/ɔɪ/": (3, "diphthong", "双元音 [ɔɪ] — 从 /ɔ/ 滑向 /ɪ/，嘴唇从圆到扁",
             ["从 /ɔ/ 的位置开始（圆唇）","滑向 /ɪ/（展唇）","嘴唇从圆到扁","类似中文「奥伊」连读"]),
    "/əʊ/": (2, "diphthong", "双元音 [əʊ] — 从 /ə/ 滑向 /ʊ/，类似字母 O 的发音",
             ["从放松的 /ə/ 开始","滑向 /ʊ/，嘴唇逐渐收圆","嘴巴从开到合，从扁到圆","类似中文「欧」"]),
    "/aʊ/": (2, "diphthong", "双元音 [aʊ] — 从 /a/ 滑向 /ʊ/，嘴巴从大到小",
             ["从张大嘴的 /a/ 开始","滑向 /ʊ/，嘴唇收圆","嘴巴从大到小，从开到合","类似中文「傲」"]),
    "/ɪə/": (3, "diphthong", "双元音 [ɪə] — 从 /ɪ/ 滑向 /ə/，舌位从高到低",
             ["从 /ɪ/ 的位置开始","滑向中央元音 /ə/","舌位从高到低","类似中文「伊尔」连读但不卷舌"]),
    "/eə/": (3, "diphthong", "双元音 [eə] — 从 /e/ 滑向 /ə/",
             ["从 /e/ 的位置开始","滑向中央元音 /ə/","嘴巴从半开到自然张开","类似中文「埃尔」连读但不卷舌"]),
    "/ʊə/": (3, "diphthong", "双元音 [ʊə] — 从 /ʊ/ 滑向 /ə/",
             ["从 /ʊ/ 的位置开始（圆唇）","滑向中央元音 /ə/","嘴唇从圆到自然","类似中文「乌尔」连读但不卷舌"]),
    "/p/": (1, "plosive", "清辅音 [p] — 双唇紧闭，气流冲出，声带不振动",
            ["双唇紧闭形成阻碍","气流突然冲出","声带不振动（清辅音）","类似中文「泼」的声母但送气更强"]),
    "/b/": (1, "plosive", "浊辅音 [b] — 双唇紧闭，气流冲出，声带振动",
            ["双唇紧闭形成阻碍，与 /p/ 相同","气流冲出时声带振动（浊辅音）","类似中文「波」的声母"]),
    "/t/": (1, "plosive", "清辅音 [t] — 舌尖抵上齿龈，气流冲出，声带不振动",
            ["舌尖抵住上齿龈","气流突然冲出","声带不振动（清辅音）","类似中文「特」的声母但舌尖位置不同"]),
    "/d/": (1, "plosive", "浊辅音 [d] — 舌尖抵上齿龈，气流冲出，声带振动",
            ["舌尖抵住上齿龈，与 /t/ 相同","气流冲出时声带振动（浊辅音）","类似中文「的」的声母"]),
    "/k/": (1, "plosive", "清辅音 [k] — 舌后部抵软腭，气流冲出，声带不振动",
            ["舌后部抵住软腭","气流突然冲出","声带不振动（清辅音）","类似中文「科」的声母但送气更强"]),
    "/g/": (1, "plosive", "浊辅音 [g] — 舌后部抵软腭，气流冲出，声带振动",
            ["舌后部抵住软腭，与 /k/ 相同","气流冲出时声带振动（浊辅音）","类似中文「哥」的声母"]),
    "/f/": (1, "fricative", "清辅音 [f] — 上齿咬下唇，气流挤出，声带不振动",
            ["上齿轻轻接触下唇","气流从唇齿间挤出","声带不振动（清辅音）","类似中文「佛」的声母"]),
    "/v/": (2, "fricative", "浊辅音 [v] — 上齿咬下唇，气流挤出，声带振动",
            ["上齿轻咬下唇，与 /f/ 相同","气流挤出时声带振动（浊辅音）","中文没有这个音，注意区分 /f/ 和 /v/"]),
    "/θ/": (3, "fricative", "清辅音 [θ] — 舌尖置于上下齿间，气流挤出，声带不振动",
            ["舌尖轻轻放在上下齿之间","气流从舌齿缝隙挤出","声带不振动（清辅音）","中文没有这个音！注意不要发成 /s/","想象轻轻咬住舌尖吹气"]),
    "/ð/": (4, "fricative", "浊辅音 [ð] — 舌尖置于上下齿间，气流挤出，声带振动",
            ["舌尖轻轻放在上下齿之间，与 /θ/ 相同","气流挤出时声带振动（浊辅音）","中文没有这个音！注意区分 /θ/ 和 /ð/"]),
    "/s/": (1, "fricative", "清辅音 [s] — 舌尖靠近上齿龈，气流挤出，声带不振动",
            ["舌尖靠近上齿龈但不接触","气流从舌齿缝隙挤出","声带不振动（清辅音）","类似中文「丝」的声母"]),
    "/z/": (2, "fricative", "浊辅音 [z] — 舌尖靠近上齿龈，气流挤出，声带振动",
            ["舌尖靠近上齿龈，与 /s/ 相同","气流挤出时声带振动（浊辅音）","类似中文「资」的声母但摩擦更强"]),
    "/ʃ/": (2, "fricative", "清辅音 [ʃ] — 舌尖靠近上齿龈后，双唇微突，声带不振动",
            ["舌尖靠近上齿龈后部","双唇微微突出","声带不振动（清辅音）","类似中文「诗」的声母但嘴唇更突"]),
    "/ʒ/": (3, "fricative", "浊辅音 [ʒ] — 舌尖靠近上齿龈后，双唇微突，声带振动",
            ["舌尖靠近上齿龈后部，与 /ʃ/ 相同","气流挤出时声带振动（浊辅音）","中文没有这个音！注意区分 /ʃ/ 和 /ʒ/"]),
    "/h/": (1, "fricative", "清辅音 [h] — 声门摩擦，气流自由通过，声带不振动",
            ["气流从声门通过，轻微摩擦","口腔形状取决于后面的元音","声带不振动（清辅音）","类似中文「喝」的声母但更轻"]),
    "/tʃ/": (2, "affricate", "清辅音 [tʃ] — 舌尖抵上齿龈后，气流冲出摩擦，声带不振动",
             ["舌尖抵住上齿龈后部","气流先阻塞后摩擦","声带不振动（清辅音）","类似中文「吃」的声母"]),
    "/dʒ/": (2, "affricate", "浊辅音 [dʒ] — 舌尖抵上齿龈后，气流冲出摩擦，声带振动",
             ["舌尖抵住上齿龈后部，与 /tʃ/ 相同","气流冲出时声带振动（浊辅音）","类似中文「知」的声母"]),
    "/m/": (1, "nasal", "浊辅音 [m] — 双唇紧闭，气流从鼻腔通过，声带振动",
            ["双唇紧闭","软腭下垂，气流从鼻腔通过","声带振动（浊辅音）","类似中文「摸」的声母"]),
    "/n/": (1, "nasal", "浊辅音 [n] — 舌尖抵上齿龈，气流从鼻腔通过，声带振动",
            ["舌尖抵住上齿龈","软腭下垂，气流从鼻腔通过","声带振动（浊辅音）","类似中文「呢」的声母"]),
    "/ŋ/": (2, "nasal", "浊辅音 [ŋ] — 舌后部抵软腭，气流从鼻腔通过，声带振动",
            ["舌后部抵住软腭","气流从鼻腔通过","声带振动（浊辅音）","类似中文「ng」韵尾（如「英」的结尾）","注意：普通话中 ŋ 只做韵尾，英语中可出现在词中"]),
    "/l/": (2, "liquid", "浊辅音 [l] — 舌尖抵上齿龈，气流从舌两侧通过，声带振动",
            ["舌尖抵住上齿龈","气流从舌头两侧通过","声带振动（浊辅音）","类似中文「了」的声母","注意区分清晰的 /l/（词首）和含糊的 /l/（词尾）"]),
    "/r/": (3, "liquid", "浊辅音 [r] — 舌尖向硬腭卷起，气流通过，声带振动",
            ["舌尖向上卷起靠近硬腭","舌尖不接触任何部位","声带振动（浊辅音）","注意：英语 /r/ 不卷舌，舌尖不碰上颚","类似中文「日」的声母但更轻，不摩擦"]),
    "/j/": (1, "glide", "浊辅音 [j] — 舌前部向硬腭抬起，快速滑向后面的元音",
            ["舌前部向硬腭抬起","快速滑向后面的元音","声带振动（浊辅音）","类似中文「也」的声母但更短"]),
    "/w/": (1, "glide", "浊辅音 [w] — 双唇收圆突出，快速滑向后面的元音",
            ["双唇收圆并突出","快速滑向后面的元音","声带振动（浊辅音）","类似中文「我」的声母但嘴唇更突出"]),
    "/dr/": (2, "affricate", "浊辅音 [dr] — 辅音连缀，/d/ + /r/ 快速连读",
             ["舌尖抵上齿龈发 /d/","快速滑向 /r/ 的位置","声带振动","类似中文「捉」的声母但不卷舌"]),
    "/tr/": (2, "affricate", "清辅音 [tr] — 辅音连缀，/t/ + /r/ 快速连读",
             ["舌尖抵上齿龈发 /t/","快速滑向 /r/ 的位置","声带不振动","类似中文「戳」的声母但不卷舌"]),
    "/ts/": (2, "affricate", "清辅音 [ts] — 辅音连缀，/t/ + /s/ 快速连读",
             ["舌尖抵上齿龈发 /t/","快速滑向 /s/","声带不振动","类似中文「次」的声母"]),
    "/dz/": (2, "affricate", "浊辅音 [dz] — 辅音连缀，/d/ + /z/ 快速连读",
             ["舌尖抵上齿龈发 /d/","快速滑向 /z/","声带振动","类似中文「资」的声母"]),
}

PHONEME_ORDER = [
    "/iː/", "/ɪ/", "/e/", "/æ/", "/ʌ/", "/ɑː/", "/ɒ/", "/ɔː/", "/ʊ/", "/uː/", "/ɜː/", "/ə/",
    "/eɪ/", "/aɪ/", "/ɔɪ/", "/əʊ/", "/aʊ/", "/ɪə/", "/eə/", "/ʊə/",
    "/p/", "/b/", "/t/", "/d/", "/k/", "/g/",
    "/f/", "/v/", "/θ/", "/ð/", "/s/", "/z/", "/ʃ/", "/ʒ/", "/h/",
    "/tʃ/", "/dʒ/",
    "/m/", "/n/", "/ŋ/",
    "/l/", "/r/", "/j/", "/w/",
    "/dr/", "/tr/", "/ts/", "/dz/",
]


def gen_words(symbol):
    """为一个音标生成 words 数组，按字母序"""
    mapped = SYMBOL_MAP.get(symbol, symbol)
    info = site_data.get(mapped, site_data.get(symbol, {}))
    raw_words = info.get("words", {})
    lines = []
    for word_name in sorted(raw_words.keys()):
        meta = WORD_META.get(word_name)
        if not meta:
            print(f"  ⚠️  Missing WORD_META for: {word_name}", file=sys.stderr)
            continue
        meaning, emoji, phonetic, pos_map = meta
        position = pos_map.get(symbol)
        if position is None:
            print(f"  ⚠️  {word_name} has no position for {symbol}", file=sys.stderr)
            continue
        audio_url = f"/assets/audio/words/{word_name}.aac"
        lines.append(
            f'      {{ word: "{word_name}", meaning: "{meaning}", image: "{emoji}", '
            f'phonetic: "{phonetic}", audio: "{audio_url}", position: {position} }},'
        )
    return "\n".join(lines)


def gen_phoneme_entry(symbol, idx):
    meta = OLD_PHONEMES.get(symbol)
    if not meta:
        print(f"  ⚠️  Missing phoneme meta for: {symbol}", file=sys.stderr)
        return None

    difficulty, subtype, desc, tips = meta
    symbol_clean = symbol.replace("/", "")
    words = gen_words(symbol)

    return f"""  {{
    symbol: "{symbol}",
    type: "{'vowel' if idx < 20 else 'consonant'}",
    subtype: "{subtype}",
    description: "{desc}",
    difficulty: {difficulty},
    sortOrder: {idx + 1},
    tips: JSON.stringify([
{chr(10).join(f'      "{t}",' for t in tips)}
    ]),
    mouthShapes: [
        {{ imageUrl: "/assets/video/mouth/{symbol_clean}.mp4", view: "front", description: "正面口型示范" }}
      ],
    words: [
{words}
    ],
  }}"""


def main():
    entries = []
    for idx, symbol in enumerate(PHONEME_ORDER):
        entry = gen_phoneme_entry(symbol, idx)
        if entry:
            entries.append(entry)

    phonemes_block = "const phonemes: PhonemeSeed[] = [\n" + ",\n".join(entries) + "\n];"

    # Full seed.ts output
    print(r"""import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: process.env["DATABASE_URL"] ?? "file:./dev.db",
  }),
});

interface PhonemeSeed {
  symbol: string;
  type: string;
  subtype: string;
  description: string;
  difficulty: number;
  sortOrder: number;
  tips: string;
  mouthShapes: { imageUrl: string; view: string; description: string }[];
  words: { word: string; meaning: string; image: string; phonetic: string; audio: string; position: number }[];
}
""")
    print(phonemes_block)
    print(r"""
async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data (order matters due to FK constraints)
  await prisma.practiceRecord.deleteMany();
  await prisma.learningProgress.deleteMany();
  await prisma.wordPhoneme.deleteMany();
  await prisma.mouthShape.deleteMany();
  await prisma.phonemeAudio.deleteMany();
  await prisma.word.deleteMany();
  await prisma.phoneme.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const demoUser = await prisma.user.create({
    data: {
      nickname: "demo",
      password: "$2b$10$placeholder",
      avatar: "👦",
    },
  });
  console.log(`  ✅ Demo user created (id: ${demoUser.id})`);

  // Create words cache (deduplicate by word string)
  const wordMap = new Map<string, number>();

  for (const p of phonemes) {
    // Create phoneme
    const phoneme = await prisma.phoneme.create({
      data: {
        symbol: p.symbol,
        type: p.type,
        subtype: p.subtype,
        description: p.description,
        difficulty: p.difficulty,
        sortOrder: p.sortOrder,
        tips: p.tips,
      },
    });

    // Create audio record
    await prisma.phonemeAudio.create({
      data: {
        phonemeId: phoneme.id,
        audioUrl: `/assets/audio/${p.symbol.replace(/\//g, "")}.mp3`,
        speed: "normal",
      },
    });

    // Create mouth shapes
    for (const ms of p.mouthShapes) {
      await prisma.mouthShape.create({
        data: {
          phonemeId: phoneme.id,
          imageUrl: ms.imageUrl,
          view: ms.view,
          description: ms.description,
        },
      });
    }

    // Create words and word-phoneme links
    for (const w of p.words) {
      let wordId = wordMap.get(w.word);
      if (!wordId) {
        const word = await prisma.word.create({
          data: {
            word: w.word,
            meaning: w.meaning,
            image: w.image,
            phonetic: w.phonetic,
            audio: w.audio,
          },
        });
        wordId = word.id;
        wordMap.set(w.word, wordId);
      }

      await prisma.wordPhoneme.create({
        data: {
          wordId: wordId,
          phonemeId: phoneme.id,
          position: w.position,
        },
      });
    }
  }

  const phonemeCount = await prisma.phoneme.count();
  const wordCount = await prisma.word.count();
  const mouthShapeCount = await prisma.mouthShape.count();
  const linkCount = await prisma.wordPhoneme.count();

  console.log(`\n📊 Seed complete:`);
  console.log(`   Phonemes:     ${phonemeCount}`);
  console.log(`   Words:        ${wordCount}`);
  console.log(`   Mouth shapes: ${mouthShapeCount}`);
  console.log(`   Word links:   ${linkCount}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
""")


if __name__ == "__main__":
    main()
