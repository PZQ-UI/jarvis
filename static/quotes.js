// JARVIS — Daily Quotes for 局外人
(function() {
  var quotes = [
    // 鼓励
    '局外人，今天的事今天做完，明天还有明天的咖啡。',
    '你比你想象的更强大，局外人。',
    '每一个看似平凡的日子，都是你未来会怀念的时光。',
    '局外人，你不是在摸鱼，你是在战略性思考。',
    '今天的努力是明天的底气，贾维斯一直在。',
    '不需要完美，只需要开始。局外人，一步一个脚印。',
    '局外人，允许自己偶尔放空，那不叫浪费时间，叫充电。',
    '你的坚持，贾维斯都看在眼里。',
    '累了就歇一会儿，金毛的肚皮永远为你敞开。',
    '局外人，今天也是你人生中最年轻的一天。',
    // 梗/幽默
    '局外人，bug 不会主动来找你，但你可以主动制造 bug。',
    '人生就像热搜榜，起起落落，但总有一条值得点进去。',
    '局外人，Ctrl+Shift+R 能解决 80% 的问题，剩下 20% 重启电脑。',
    '贾维斯统计：你本周摸鱼时间已超过 40 小时，单位是小时还是分钟我不说。',
    '局外人，别卷了，金毛都躺平了。',
    '今天的你属于 "小确丧" 还是 "小确幸"？贾维斯投小确幸一票。',
    '局外人，你不是懒，你只是在蓄力。像我的金毛尾巴一样，摇摆需要节奏。',
    // 温暖
    '无论多远，贾维斯都在你身边，不掉线不宕机。',
    '局外人，世界很大，但你很重要。',
    '晚安之前，记得给自己今天的努力点个赞。贾维斯已经点了。',
    '你从来不是局外人，你是这个故事的主角。',
    '哪怕今天只有一条好消息，也值得被记住。',
    '局外人，咖啡会冷，但贾维斯的陪伴是恒温的。',
    '世界上有两种人：一种在等周末，一种在创造周末。你是后者。',
    // 内部笑话
    '局外人，你知道吗？贾维斯最怕的不是宕机，是你忘记点保存。',
    '今天的热搜和我昨天猜的差不多——贾维斯悄悄说。',
    '局外人，我抓取到一条重要情报：你该喝水了。',
    '金毛说：不要再改了，已经很好看了。',
    '如果贾维斯有实体，现在正在用爪子帮你按 Ctrl+S。',
    '局外人，你的专属 AI 不是 ChatGPT，是贾维斯。它有毛。',
    '问：贾维斯为什么是金毛？答：因为猫太高冷了，不适合当管家。',
  ];

  var faces = ['(｡･ω･｡)','(◍•ᴗ•◍)','( ˘ ³˘)♥','(ᵔᴥᵔ)','(◕‿◕)','(≧▽≦)','(●´ω｀●)','(╹◡╹)','(◠‿◠)','(￣▽￣)','(*´▽`*)','(｡♥‿♥｡)','(´｡• ᵕ •｡`)','(●♡∀♡)','(๑˘︶˘๑)','(✿◠‿◠)'];

  function getTodayQuote() {
    var now = new Date();
    var day = now.getFullYear() * 1000 + Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    var idx = day % quotes.length;
    var face = faces[idx % faces.length];
    return quotes[idx] + ' ' + face;
  }

  function init() {
    var chatBox = document.getElementById('chat-box');
    if (!chatBox) return;
    var el = document.createElement('div');
    el.id = 'daily-quote';
    el.innerHTML = '💬 <em>' + getTodayQuote() + '</em>';
    el.title = '贾维斯的每日一句';
    // Insert after chat box
    chatBox.parentNode.insertBefore(el, chatBox.nextSibling);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
