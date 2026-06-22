// JARVIS — Photo Wall
(function() {
  // Seeded shuffle: same day every year gets same item, but order varies by year
  function dailyPick(list) {
    var now = new Date();
    var dayOfYear = Math.floor((now - new Date(now.getFullYear(),0,0)) / 86400000);
    var seed = now.getFullYear() * 31 + dayOfYear * 17;
    var idx = (seed % list.length + list.length) % list.length;
    return list[idx];
  }

  var TIPS = [
    { title: '白醋除水垢', desc: '水壶加白醋烧开，水垢自动脱落', link: 'https://www.bing.com/search?q=白醋除水垢小妙招' },
    { title: '牙膏擦小白鞋', desc: '牙膏+旧牙刷，小白鞋焕然一新', link: 'https://www.bing.com/search?q=牙膏清洗小白鞋方法' },
    { title: '微波炉清洁', desc: '一碗水+柠檬片加热3分钟', link: 'https://www.bing.com/search?q=微波炉清洁小妙招' },
    { title: '鸡蛋保鲜测试', desc: '放水里：沉底新鲜，浮起别吃', link: 'https://www.bing.com/search?q=鸡蛋新鲜度测试方法' },
    { title: '香蕉保鲜', desc: '保鲜膜包香蕉根部，多放3天', link: 'https://www.bing.com/search?q=香蕉保鲜方法' },
    { title: '衣服去油渍', desc: '洗洁精+小苏打，涂抹静置再洗', link: 'https://www.bing.com/search?q=衣服去油渍小妙招' },
    { title: '冰箱除味', desc: '放一卷卫生纸或咖啡渣', link: 'https://www.bing.com/search?q=冰箱除味小妙招' },
    { title: '毛巾变硬', desc: '白醋+小苏打泡洗，毛巾恢复柔软', link: 'https://www.bing.com/search?q=毛巾变硬怎么恢复柔软' },
    { title: '眼镜当手机支架', desc: '墨镜倒过来就是手机支架', link: 'https://www.bing.com/search?q=生活小妙招手机支架' },
    { title: '切洋葱不流泪', desc: '先放冰箱冻10分钟再切', link: 'https://www.bing.com/search?q=切洋葱不流泪的方法' },
    { title: '鞋子除臭', desc: '茶包或小苏打放鞋里过夜', link: 'https://www.bing.com/search?q=鞋子除臭小妙招' },
    { title: '马桶清洁', desc: '可乐倒进去泡一小时再冲', link: 'https://www.bing.com/search?q=可乐清洁马桶方法' },
    { title: '银饰变亮', desc: '牙膏+软布擦拭，银饰恢复光泽', link: 'https://www.bing.com/search?q=银饰清洗变亮方法' },
    { title: '窗户不留水痕', desc: '白醋+水1:1，擦窗不留痕', link: 'https://www.bing.com/search?q=擦窗户不留水痕妙招' },
    { title: '枕头除螨', desc: '保鲜袋密封放阳光下暴晒3小时', link: 'https://www.bing.com/search?q=枕头除螨小妙招' },
    { title: '衣服防静电', desc: '喷一点点水或涂护手霜在衣物内侧', link: 'https://www.bing.com/search?q=衣服防静电小妙招' },
    { title: '铁锅防锈', desc: '洗净擦干后涂一层薄油', link: 'https://www.bing.com/search?q=铁锅防锈保养方法' },
    { title: '柠檬去腥', desc: '切菜板用柠檬片擦拭去腥味', link: 'https://www.bing.com/search?q=柠檬去腥味砧板清洁' },
    { title: '快速剥蒜', desc: '蒜瓣放碗里盖上盖子猛摇30秒', link: 'https://www.bing.com/search?q=快速剥蒜皮小妙招' },
    { title: '米饭防粘锅', desc: '煮饭前滴几滴油，米饭粒粒分明', link: 'https://www.bing.com/search?q=煮饭不粘锅小妙招' },
    { title: '鲜花保鲜', desc: '花瓶水里加一点白糖+白醋', link: 'https://www.bing.com/search?q=鲜花保鲜延长时间方法' },
    { title: '牛仔裤不褪色', desc: '第一次洗加盐水浸泡固色', link: 'https://www.bing.com/search?q=牛仔裤固色不褪色方法' },
    { title: '水龙头水渍', desc: '牙膏+干布擦拭，光亮如新', link: 'https://www.bing.com/search?q=水龙头水渍清洁方法' },
    { title: '蚊虫叮咬止痒', desc: '肥皂水涂抹，碱性和毒素马上止痒', link: 'https://www.bing.com/search?q=蚊虫叮咬止痒小妙招' },
    { title: '毛衣防缩水', desc: '冷水手洗+护发素浸泡10分钟', link: 'https://www.bing.com/search?q=毛衣不缩水清洗方法' },
    { title: '抽屉变顺滑', desc: '蜡烛在滑轨上摩擦，抽屉轻松拉', link: 'https://www.bing.com/search?q=抽屉卡顿润滑小妙招' },
    { title: '口香糖粘衣服', desc: '冰块敷硬后轻轻刮掉', link: 'https://www.bing.com/search?q=口香糖粘衣服怎么去除' },
    { title: '毛巾架挂锅盖', desc: '毛巾架倒着装，完美收纳锅盖', link: 'https://www.bing.com/search?q=厨房收纳锅盖妙招' },
    { title: '手机进水', desc: '立即关机放大米里24小时', link: 'https://www.bing.com/search?q=手机进水急救方法' },
    { title: '煮饺子不粘', desc: '水里加一点盐，饺子皮不会破', link: 'https://www.bing.com/search?q=煮饺子不粘不破小技巧' },
    { title: '蜂蜜不结晶', desc: '常温避光保存，不要放冰箱', link: 'https://www.bing.com/search?q=蜂蜜结晶预防方法' },
    { title: '鞋子磨脚', desc: '新鞋磨脚处涂白酒，穿几次就软了', link: 'https://www.bing.com/search?q=新鞋磨脚解决方法' },
    { title: '厕所异味', desc: '火柴点燃后吹灭放厕所，瞬间除味', link: 'https://www.bing.com/search?q=厕所除异味小妙招' },
    { title: '绿豆汤煮烂', desc: '绿豆先冷冻一晚再煮，10分钟开花', link: 'https://www.bing.com/search?q=绿豆汤快速煮烂方法' },
    { title: '镜子防雾', desc: '干肥皂在镜面涂抹后擦净，一周不起雾', link: 'https://www.bing.com/search?q=镜子防雾小妙招' },
    { title: '快递单隐私', desc: '风油精涂快递单，字迹瞬间消失', link: 'https://www.bing.com/search?q=快递单隐私保护方法' },
    { title: '牛仔裤固色', desc: '白醋+盐泡第一次洗，久穿不褪色', link: 'https://www.bing.com/search?q=牛仔裤不褪色固色方法' },
    { title: '花洒堵了', desc: '塑料袋装白醋绑花洒上泡一夜', link: 'https://www.bing.com/search?q=花洒堵塞清洗方法' },
    { title: '衣服起球', desc: '剃须刀轻轻刮表面，毛球全没了', link: 'https://www.bing.com/search?q=衣服起球去除方法' },
    { title: '窗户缝清洁', desc: '旧牙刷+白醋刷窗户轨道', link: 'https://www.bing.com/search?q=窗户缝隙清洁妙招' },
    { title: '大蒜保存', desc: '挂通风处或切碎冷冻，不会发芽', link: 'https://www.bing.com/search?q=大蒜保存不发芽方法' },
    { title: '辣到手', desc: '牛奶或酸奶洗手，解辣效果最好', link: 'https://www.bing.com/search?q=手辣到了怎么快速解辣' },
    { title: '锅底烧黑', desc: '小苏打+白醋敷锅底，静置一擦就亮', link: 'https://www.bing.com/search?q=锅底烧黑清洗妙招' },
    { title: '口香糖粘头发', desc: '涂花生酱揉搓，口香糖自动滑落', link: 'https://www.bing.com/search?q=口香糖粘头发怎么去除' },
    { title: '毛呢大衣起球', desc: '海绵粗糙面顺着纹理擦', link: 'https://www.bing.com/search?q=毛呢大衣起球怎么处理' },
    { title: '下水道疏通', desc: '小苏打+白醋倒进去，沸水冲洗', link: 'https://www.bing.com/search?q=下水道疏通小妙招' },
    { title: '衣服染上颜色', desc: '肥皂+小苏打煮开浸泡', link: 'https://www.bing.com/search?q=衣服染色怎么恢复' },
    { title: '壁虎/蟑螂', desc: '洋葱切片放角落，气味驱虫', link: 'https://www.bing.com/search?q=家里驱虫自然方法' },
    { title: '蔬菜保鲜', desc: '绿叶菜用厨房纸包好放密封袋', link: 'https://www.bing.com/search?q=蔬菜保鲜延长方法' },
  ];

  var PICKS = [
    { title: '📖 《活着》', desc: '余华 · 人是为了活着本身而活着', link: 'https://www.bing.com/search?q=活着+余华+书评' },
    { title: '📖 《小王子》', desc: '圣埃克苏佩里 · 真正重要的东西用眼睛是看不见的', link: 'https://www.bing.com/search?q=小王子+书评' },
    { title: '📖 《三体》', desc: '刘慈欣 · 给岁月以文明，给时光以生命', link: 'https://www.bing.com/search?q=三体+刘慈欣+书评' },
    { title: '📖 《百年孤独》', desc: '马尔克斯 · 魔幻现实主义的巅峰', link: 'https://www.bing.com/search?q=百年孤独+书评' },
    { title: '📖 《人间值得》', desc: '中村恒子 · 90岁奶奶的人生智慧', link: 'https://www.bing.com/search?q=人间值得+书评' },
    { title: '📖 《被讨厌的勇气》', desc: '岸见一郎 · 阿德勒心理学通俗读本', link: 'https://www.bing.com/search?q=被讨厌的勇气+书评' },
    { title: '🎧 文化有限', desc: '每周聊一本书，轻松幽默有深度', link: 'https://www.bing.com/search?q=文化有限+播客' },
    { title: '🎧 随机波动', desc: '三位女性媒体人的泛文化播客', link: 'https://www.bing.com/search?q=随机波动+播客' },
    { title: '🎧 不合时宜', desc: '年轻人视角聊社会文化议题', link: 'https://www.bing.com/search?q=不合时宜+播客' },
    { title: '📖 《局外人》', desc: '加缪 · 给所有在人群中感到疏离的人', link: 'https://www.bing.com/search?q=局外人+加缪+书评' },
    { title: '📖 《蛤蟆先生》', desc: '罗伯特 · 一本给成年人的心理疗愈书', link: 'https://www.bing.com/search?q=蛤蟆先生去看心理医生+书评' },
    { title: '🎧 谐星聊天会', desc: '脱口秀演员聊日常，笑到肚子疼', link: 'https://www.bing.com/search?q=谐星聊天会+播客' },
    { title: '🎧 日谈公园', desc: '文化类播客标杆，选题包罗万象', link: 'https://www.bing.com/search?q=日谈公园+播客' },
    { title: '📖 《月亮与六便士》', desc: '毛姆 · 满地六便士，他却抬头看见了月亮', link: 'https://www.bing.com/search?q=月亮与六便士+书评' },
    { title: '📖 《围城》', desc: '钱锺书 · 城里的人想出来，城外的人想进去', link: 'https://www.bing.com/search?q=围城+钱锺书+书评' },
    { title: '📖 《1984》', desc: '乔治·奥威尔 · 反乌托邦经典', link: 'https://www.bing.com/search?q=1984+奥威尔+书评' },
    { title: '📖 《人类简史》', desc: '赫拉利 · 从动物到上帝', link: 'https://www.bing.com/search?q=人类简史+书评' },
    { title: '📖 《非暴力沟通》', desc: '马歇尔 · 说话之前，先看见对方的感受', link: 'https://www.bing.com/search?q=非暴力沟通+书评' },
    { title: '📖 《平凡的世界》', desc: '路遥 · 平凡人的不平凡史诗', link: 'https://www.bing.com/search?q=平凡的世界+书评' },
    { title: '📖 《追风筝的人》', desc: '胡赛尼 · 为你，千千万万遍', link: 'https://www.bing.com/search?q=追风筝的人+书评' },
    { title: '🎧 故事FM', desc: '用你的声音讲述真实故事', link: 'https://www.bing.com/search?q=故事FM+播客' },
    { title: '🎧 忽左忽右', desc: '文化沙龙式播客，题材广泛', link: 'https://www.bing.com/search?q=忽左忽右+播客' },
    { title: '🎧 声东击西', desc: '驻美记者聊世界新鲜事', link: 'https://www.bing.com/search?q=声东击西+播客' },
    { title: '📖 《杀死一只知更鸟》', desc: '哈珀·李 · 关于勇气与正义的成长故事', link: 'https://www.bing.com/search?q=杀死一只知更鸟+书评' },
    { title: '📖 《苏菲的世界》', desc: '乔斯坦 · 一封哲学入门的长信', link: 'https://www.bing.com/search?q=苏菲的世界+书评' },
    { title: '📖 《刻意练习》', desc: '艾利克森 · 天才不是天生的', link: 'https://www.bing.com/search?q=刻意练习+书评' },
    { title: '🎧 无聊斋', desc: '两个主播闲聊生活琐事，轻松有趣', link: 'https://www.bing.com/search?q=无聊斋+播客' },
    { title: '📖 《霍乱时期的爱情》', desc: '马尔克斯 · 跨越半个世纪的爱情', link: 'https://www.bing.com/search?q=霍乱时期的爱情+书评' },
    { title: '📖 《思考，快与慢》', desc: '卡尼曼 · 诺贝尔奖得主的思维科学', link: 'https://www.bing.com/search?q=思考快与慢+书评' },
    { title: '🎧 八分', desc: '梁文道的文化评论播客', link: 'https://www.bing.com/search?q=八分+梁文道+播客' },
    { title: '📖 《边城》', desc: '沈从文 · 湘西小镇的纯美与哀愁', link: 'https://www.bing.com/search?q=边城+沈从文+书评' },
    { title: '📖 《解忧杂货店》', desc: '东野圭吾 · 穿越时空的温暖回信', link: 'https://www.bing.com/search?q=解忧杂货店+书评' },
    { title: '📖 《牧羊少年》', desc: '保罗·柯艾略 · 当你想要某种东西时，整个宇宙会合力助你', link: 'https://www.bing.com/search?q=牧羊少年奇幻之旅+书评' },
    { title: '🎧 大内密谈', desc: '音乐+生活，京城最老牌独立播客', link: 'https://www.bing.com/search?q=大内密谈+播客' },
    { title: '📖 《人性的弱点》', desc: '卡耐基 · 人际关系的永恒经典', link: 'https://www.bing.com/search?q=人性的弱点+书评' },
    { title: '📖 《万历十五年》', desc: '黄仁宇 · 大历史观下的明朝转折', link: 'https://www.bing.com/search?q=万历十五年+书评' },
    { title: '🎧 喷嚏', desc: '两个女生的欢乐闲聊，笑到停不下来', link: 'https://www.bing.com/search?q=喷嚏+播客' },
    { title: '📖 《房思琪的初恋乐园》', desc: '林奕含 · 文字美到让人心碎', link: 'https://www.bing.com/search?q=房思琪的初恋乐园+书评' },
    { title: '📖 《你当像鸟飞往你的山》', desc: '塔拉 · 教育如何重塑一个人', link: 'https://www.bing.com/search?q=你当像鸟飞往你的山+书评' },
    { title: '🎧 得意忘形', desc: '学霸主播聊心理学与自我成长', link: 'https://www.bing.com/search?q=得意忘形+播客' },
    { title: '📖 《刀锋》', desc: '毛姆 · 一个人如何寻找生命的意义', link: 'https://www.bing.com/search?q=刀锋+毛姆+书评' },
    { title: '📖 《原则》', desc: '达利欧 · 桥水基金创始人的生活与工作原则', link: 'https://www.bing.com/search?q=原则+达利欧+书评' },
    { title: '🎧 看理想', desc: '梁文道团队出品的深度文化音频', link: 'https://www.bing.com/search?q=看理想+播客' },
    { title: '📖 《小妇人》', desc: '路易莎 · 四个女孩的成长与选择', link: 'https://www.bing.com/search?q=小妇人+书评' },
    { title: '📖 《时间的秩序》', desc: '罗韦利 · 诗意物理学，颠覆时间认知', link: 'https://www.bing.com/search?q=时间的秩序+书评' },
    { title: '🎧 说归说', desc: '文化访谈类播客，对话有趣的人', link: 'https://www.bing.com/search?q=说归说+播客' },
    { title: '📖 《海边的卡夫卡》', desc: '村上春树 · 十五岁少年的奇幻冒险', link: 'https://www.bing.com/search?q=海边的卡夫卡+书评' },
    { title: '📖 《原子习惯》', desc: '詹姆斯·克利尔 · 微习惯带来巨大改变', link: 'https://www.bing.com/search?q=原子习惯+书评' },
  ];

  var SCENERY = [
    { title: '云南·洱海', desc: '苍山洱海，风花雪月', gradient: 'linear-gradient(180deg, #87ceeb 0%, #b0e0f0 40%, #4682b4 60%, #2c5f8a 80%, #1a3a5c 100%)', link: 'https://www.bing.com/search?q=洱海旅游攻略' },
    { title: '西藏·纳木错', desc: '天湖圣境，心灵之旅', gradient: 'linear-gradient(180deg, #87cefa 0%, #e0f0ff 30%, #4682b4 50%, #1a3a6a 70%, #0a1a3a 100%)', link: 'https://www.bing.com/search?q=纳木错旅游攻略' },
    { title: '桂林·漓江', desc: '山水甲天下', gradient: 'linear-gradient(180deg, #a8d8ea 0%, #c8e8c8 35%, #6aaa6a 55%, #3a6a3a 75%, #1a3a1a 100%)', link: 'https://www.bing.com/search?q=漓江旅游攻略' },
    { title: '杭州·西湖', desc: '淡妆浓抹总相宜', gradient: 'linear-gradient(180deg, #f0c8a0 0%, #fce8d8 25%, #a8d8ea 50%, #6aaa8a 70%, #3a5a4a 100%)', link: 'https://www.bing.com/search?q=西湖旅游攻略' },
    { title: '四川·九寨沟', desc: '人间仙境，童话世界', gradient: 'linear-gradient(180deg, #87ceeb 0%, #c8f0e0 30%, #40a0c0 50%, #2060a0 70%, #103060 100%)', link: 'https://www.bing.com/search?q=九寨沟旅游攻略' },
    { title: '新疆·喀纳斯', desc: '神的自留地', gradient: 'linear-gradient(180deg, #90c8e0 0%, #d8f0e8 30%, #60a0c0 50%, #306080 70%, #1a3a50 100%)', link: 'https://www.bing.com/search?q=喀纳斯旅游攻略' },
    { title: '三亚·天涯海角', desc: '碧海蓝天，椰风海韵', gradient: 'linear-gradient(180deg, #87ceeb 0%, #ffe0a0 30%, #40b0d0 55%, #2060a0 80%, #103050 100%)', link: 'https://www.bing.com/search?q=三亚旅游攻略' },
    { title: '西安·兵马俑', desc: '千年帝都，地下军团', gradient: 'linear-gradient(180deg, #d4a060 0%, #e8c8a0 35%, #a08050 60%, #604020 85%, #3a2010 100%)', link: 'https://www.bing.com/search?q=兵马俑旅游攻略' },
    { title: '张家界·天门山', desc: '悬浮山原型，云雾仙境', gradient: 'linear-gradient(180deg, #c8e0e8 0%, #a0d0c0 30%, #60a080 50%, #306040 75%, #1a3020 100%)', link: 'https://www.bing.com/search?q=张家界天门山旅游攻略' },
    { title: '黄山·云海日出', desc: '五岳归来不看山，黄山归来不看岳', gradient: 'linear-gradient(180deg, #f0c080 0%, #e8d0b0 25%, #a0c0a0 50%, #508050 75%, #1a3a1a 100%)', link: 'https://www.bing.com/search?q=黄山旅游攻略' },
    { title: '敦煌·莫高窟', desc: '大漠孤烟，千年壁画', gradient: 'linear-gradient(180deg, #e8c080 0%, #f0d8a0 30%, #c0a060 50%, #806030 75%, #4a2010 100%)', link: 'https://www.bing.com/search?q=莫高窟旅游攻略' },
    { title: '厦门·鼓浪屿', desc: '海上花园，钢琴之岛', gradient: 'linear-gradient(180deg, #87ceeb 0%, #e0f0f0 25%, #60b0c0 50%, #3070a0 75%, #103050 100%)', link: 'https://www.bing.com/search?q=鼓浪屿旅游攻略' },
  ];

  function build() {
    var el = document.createElement('div');
    el.id = 'photo-wall';
    var d = new Date().getDate();
    var s1 = dailyPick(SCENERY);
    var s2 = SCENERY[(dailyPick(SCENERY).title.length + new Date().getDate()) % SCENERY.length];

    el.innerHTML =
      '<svg class="pw-string" width="4" height="840" viewBox="0 0 4 840" preserveAspectRatio="none">' +
        '<path d="M2 0 Q8 105 2 210 Q-4 315 2 420 Q8 525 2 630 Q-4 735 2 840" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.5"/>' +
      '</svg>' +

      // Card 1: Today's Picks
      '<div class="pw-card pw-tilt1" onclick="window.open(\'https://tophub.today\',\'_blank\')" title="点击查看今日热榜">' +
        '<div class="pw-img pw-img-cover" style="background:url(/static/pet/news.jpg) center/cover;background-color:#e8e0d0;"></div>' +
        '<div class="pw-title">今日必看</div>' +
        '<div class="pw-desc">文章 · 热榜 · 精选</div>' +
      '</div>' +

      // Card 2: Daily Tip / Tutorial
      '<div class="pw-card pw-tilt2" id="pw-tip">' +
        '<div class="pw-img pw-img-cover" style="background:url(/static/pet/tips.jpg) center/cover;background-color:#e8e4f0;"></div>' +
        '<div class="pw-title" id="pw-tip-title">每日小技巧</div>' +
        '<div class="pw-desc" id="pw-tip-desc">点击学习</div>' +
      '</div>' +

      // Card 3: Daily Pick
      '<div class="pw-card pw-tilt3" id="pw-pick">' +
        '<div class="pw-img pw-img-cover" style="background:url(/static/pet/pick.jpg) center/cover;background-color:#e8f0e8;"></div>' +
        '<div class="pw-title" id="pw-pick-title">每日推荐</div>' +
        '<div class="pw-desc" id="pw-pick-desc">点击了解详情</div>' +
      '</div>' +

      // Card 4: Travel (clickable, loads local image)
      '<div class="pw-card pw-tilt4" id="pw-travel">' +
        '<div class="pw-img pw-img-cover" style="background-color:#a0c0d8;position:relative;overflow:hidden;cursor:pointer;">' +
          '<div style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,0.45);color:#fff;font-size:11px;padding:3px 6px;text-align:center;">' + s2.title + '</div>' +
        '</div>' +
        '<div class="pw-desc" style="text-align:center;">' + s2.desc + '</div>' +
      '</div>';

    document.body.appendChild(el);

    // Tip card
    var tip = TIPS[dailyPick(TIPS)];
    var tipTitle = el.querySelector('#pw-tip-title');
    var tipDesc = el.querySelector('#pw-tip-desc');
    if (tipTitle) tipTitle.textContent = tip.title;
    if (tipDesc) tipDesc.textContent = tip.desc;
    var tipCard = el.querySelector('#pw-tip');
    if (tipCard && tip.link) {
      tipCard.style.cursor = 'pointer';
      tipCard.title = '点击查看详情';
      tipCard.onclick = function(e) { e.stopPropagation(); window.open(tip.link, '_blank'); };
    }

    // Daily pick (book/podcast)
    var pick = dailyPick(PICKS);
    var pTitle = el.querySelector('#pw-pick-title');
    var pDesc = el.querySelector('#pw-pick-desc');
    if (pTitle) pTitle.textContent = pick.title;
    if (pDesc) pDesc.textContent = pick.desc;
    var pCard = el.querySelector('#pw-pick');
    if (pCard) {
      pCard.style.cursor = 'pointer';
      pCard.title = '点击查看详情';
      pCard.onclick = function(e) { e.stopPropagation(); window.open(pick.link, '_blank'); };
    }

    // Travel card click
    var tCard = el.querySelector('#pw-travel');
    if (tCard && s2.link) {
      tCard.style.cursor = 'pointer';
      tCard.title = '点击查看旅游攻略';
      tCard.onclick = function(e) { e.stopPropagation(); window.open(s2.link, '_blank'); };
    }
    // Load Bing daily wallpaper via backend proxy
    var travelImg = el.querySelector('#pw-travel .pw-img');
    if (travelImg) {
      fetch('/api/bing-photo')
        .then(function(r) { return r.json(); })
        .then(function(d) {
          if (d.status === 'ok' && d.url) {
            travelImg.style.backgroundImage = 'url(' + d.url + ')';
            travelImg.style.backgroundSize = 'cover';
            travelImg.style.backgroundPosition = 'center';
          }
        })
        .catch(function() {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
