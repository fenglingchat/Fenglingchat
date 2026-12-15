(function () {
  'use strict';
  // Kaneko et al. 2014 (Tables 1–4) and Kaneko et al. 2024 (Table 1): total purines, mg/100 g. Append new foods to preserve saved item IDs.
  const foods = [
    ['精白米（干）','谷物',25.9,'mi'],['糙米（干）','谷物',37.4,'caomi'],['大麦','谷物',44.3,'damai'],['荞麦粉','谷物',75.9,'qiaomai'],['面包粉','谷物',25.8,'mianfen'],['低筋面粉','谷物',15.7,'mianfen'],
    ['杏仁','豆类坚果',31.4,'xingren'],['红豆（干）','豆类坚果',77.6,'hongdou'],['蚕豆','豆类坚果',35.5,'candou'],['青豆（罐装）','豆类坚果',18.8,'qingdou'],['花生','豆类坚果',49.1,'huasheng'],['黄豆（干）','豆类坚果',172.5,'huangdou'],['毛豆','豆类坚果',47.9,'maodou'],['嫩豆腐（绢豆腐）','豆类坚果',20,'doufu'],['木棉豆腐（冷藏）','豆类坚果',31.1,'doufu'],['木棉豆腐（水煮3分钟）','豆类坚果',21.9,'doufu'],['豆浆','豆类坚果',22,'doujiang'],['油炸豆腐','豆类坚果',54.4,'doufu'],['纳豆','豆类坚果',113.9,'nadou'],['冻干豆腐','豆类坚果',293.1,'doufu'],
    ['芦笋（上部）','蔬菜',55.3,'lusun'],['芦笋（下部）','蔬菜',10.2,'lusun'],['牛油果','蔬菜',18.4,'niuyouguo'],['苦瓜','蔬菜',9.9,'kugua'],['竹笋（上部）','蔬菜',63.3,'zhusun'],['竹笋（下部）','蔬菜',30.8,'zhusun'],['豆芽','蔬菜',35,'douya'],['西兰花','蔬菜',70,'xilanhua'],['西兰花芽','蔬菜',129.6,'xilanhua'],['卷心菜','蔬菜',3.2,'juanxincai'],['胡萝卜','蔬菜',2.2,'huluobo'],['菜花','蔬菜',57.2,'caihua'],['小番茄','蔬菜',3.1,'fanqie'],['大白菜','蔬菜',7,'dabaicai'],['玉米','蔬菜',11.7,'yumi'],['黄瓜','蔬菜',9.4,'huanggua'],['茄子','蔬菜',50.7,'qiezi'],['大蒜','蔬菜',17,'dasuan'],['韭菜','蔬菜',19.4,'jiucai'],['生姜','蔬菜',2.3,'shengjiang'],['青椒','蔬菜',69.2,'qingjiao'],
    ['牛腩','肉类内脏',79.2,'niunan'],['牛肝','肉类内脏',219.8,'niugan'],['牛里脊','肉类内脏',98.4,'niuliji'],['牛心','肉类内脏',185,'niuxin'],['牛肾','肉类内脏',174.2,'niushen'],['牛舌','肉类内脏',90.4,'niushe'],['鸡胸肉','肉类内脏',141.2,'jixiong'],['鸡胗','肉类内脏',142.9,'jizhen'],['鸡肝','肉类内脏',312.2,'jigan'],
    ['海带','海藻',46.4,'haidai'],['紫菜（干）','海藻',591.7,'zicai'],['裙带菜（干）','海藻',262.4,'qundaicai'],
    // Added foods use Table 1 of Kaneko et al. 2024, except milk, yogurt and dried shiitake (2014 Table 2).
    ['面包','谷物',4.4,'mianbao'],['饺子皮','谷物',13.4,'jiaozi'],['燕麦片','谷物',35,'yanmai'],['意大利面','谷物',6.8,'yidalimian'],['乌冬面','谷物',12.1,'wudong'],
    ['黑豆（干）','豆类坚果',67.1,'heidou'],['鹰嘴豆','豆类坚果',26.1,'yingzuidou'],['豌豆','豆类坚果',21.8,'wandou'],['奇亚籽','豆类坚果',58.6,'qiyazi'],['芝麻','豆类坚果',36.3,'zhima'],['核桃','豆类坚果',19.6,'hetao'],
    ['鸡蛋','蛋奶',0,'jidan'],['牛奶','蛋奶',0,'niunai'],['酸奶','蛋奶',5.2,'suannai'],['奶酪','蛋奶',6,'nailao'],['黄油','蛋奶',0,'huangyou'],['淡奶油','蛋奶',0.3,'dannaiyou'],
    ['番茄','蔬菜',6.5,'fanqie'],['西葫芦','蔬菜',13.1,'xihulu'],['菠菜','蔬菜',51.4,'bocai'],['香菜','蔬菜',39.5,'xiangcai'],['红甜椒','蔬菜',1,'hongtianjiao'],['土豆','薯类',6.5,'tudou'],['红薯','薯类',17,'hongshu'],['南瓜（日本南瓜）','薯类',56.6,'nangua'],
    ['干香菇','菌菇',379.5,'xianggu'],['杏鲍菇','菌菇',13.4,'xingbaogu'],['蟹味菇','菌菇',20.8,'xieweigu'],
    ['猪肩肉','肉类内脏',81.4,'zhujian'],['猪排骨','肉类内脏',75.8,'paigu'],['猪里脊','肉类内脏',119.7,'zhuliji'],['猪肝','肉类内脏',284.8,'zhugan'],['鸡翅','肉类内脏',137.5,'jichi'],['鸡腿','肉类内脏',122.9,'jitui'],['鸭肉','肉类内脏',163.9,'yarou'],['羊肉','肉类内脏',96.2,'yangrou'],['培根','肉类内脏',74.8,'peigen'],['维也纳香肠','肉类内脏',45.5,'xiangchang'],
    ['凤尾鱼（鲜）','鱼虾海鲜',272.8,'fengweiyu'],['鲣鱼（鲜）','鱼虾海鲜',211.4,'jianyu'],['鳕鱼','鱼虾海鲜',98,'xueyu'],['牙鲆（比目鱼）','鱼虾海鲜',133.4,'bimuyu yaping'],['大比目鱼','鱼虾海鲜',113,'dabimuyu'],['鲈鱼（日本）','鱼虾海鲜',119.5,'luyu'],['秋刀鱼','鱼虾海鲜',154.9,'qiudaoyu'],['虹鳟鱼','鱼虾海鲜',180.9,'hongzunyu'],['真鲷','鱼虾海鲜',128.9,'zhendiao'],['三文鱼','鱼虾海鲜',176.5,'sanwenyu'],['金枪鱼','鱼虾海鲜',157.4,'jinqiangyu'],['太平洋褶柔鱼','鱼虾海鲜',186.8,'youyu'],['枪乌贼','鱼虾海鲜',160.5,'wuzei'],['章鱼','鱼虾海鲜',137.3,'zhangyu'],['芝虾','鱼虾海鲜',144.2,'zhixia'],['斑节对虾','鱼虾海鲜',192.3,'duixia'],['扇贝','鱼虾海鲜',104.9,'shanbei'],['柴鱼片（干）','鱼虾海鲜',493.3,'chaiyupian'],
    ['香蕉','水果',3,'xiangjiao'],['草莓','水果',2.1,'caomei'],['猕猴桃','水果',1.8,'mihoutao'],
    // Additional specimens from Kaneko et al. 2014 Tables 2, 3, 5, 6 and 2024 Table 1.
    ['橘子','水果',1.7,'juzi'],['鹌鹑蛋','蛋奶',0,'anchundan'],['奶酪粉','蛋奶',12.9,'nailaofen'],['低脂牛奶','蛋奶',0.15,'dizhiniunai'],
    ['洋葱','蔬菜',2.3,'yangcong'],['生菜','蔬菜',4.6,'shengcai'],['白萝卜（根）','蔬菜',1.7,'bailuobo'],['萝卜叶','蔬菜',33.6,'luoboye'],['萝卜芽','蔬菜',73.2,'luoboya'],['秋葵','蔬菜',39.5,'qiukui'],['紫苏叶','蔬菜',41.4,'zisu'],['欧芹','蔬菜',288.9,'ouqin'],['菠菜（嫩叶）','蔬菜',171.8,'bocai'],['日本小松菜（叶）','蔬菜',10.6,'xiaosongcai'],['大葱（日本葱）','蔬菜',41.4,'dacong'],
    ['鲜香菇','菌菇',20.8,'xianggu'],['金针菇','菌菇',49.4,'jinzhengu'],['平菇','菌菇',142.3,'pinggu'],['舞茸','菌菇',98.5,'wurong'],['滑子菇','菌菇',28.5,'huazigu'],['猴头菇','菌菇',33.5,'houtougu'],['白灵菇（白平菇）','菌菇',66.7,'bailinggu'],['木耳（干）','菌菇',155.7,'muer'],['香菇（干，熬汤用）','菌菇',242.3,'xianggu'],
    ['鲤鱼','鱼虾海鲜',103.2,'liyu'],['鲭鱼','鱼虾海鲜',122.1,'qingyu'],['飞鱼','鱼虾海鲜',154.6,'feiyu'],['鲱鱼','鱼虾海鲜',139.6,'feiyu'],['竹荚鱼','鱼虾海鲜',165.3,'zhujia'],['鳗鱼','鱼虾海鲜',92.1,'manyu'],['沙丁鱼','鱼虾海鲜',210.4,'shadingyu'],['鲅鱼','鱼虾海鲜',139.3,'bayu'],['泥鳅','鱼虾海鲜',136,'niqiu'],['鮟鱇鱼（肉）','鱼虾海鲜',70,'ankangyu'],['鮟鱇鱼肝（生）','鱼虾海鲜',104.3,'ankang'],['鮟鱇鱼肝（蒸）','鱼虾海鲜',399.2,'ankang'],
    ['虾米（樱花虾干）','鱼虾海鲜',749.1,'xiami xia'],['牡丹虾','鱼虾海鲜',53.4,'mudanxia'],['日本对虾','鱼虾海鲜',195.3,'duixia'],['磷虾','鱼虾海鲜',225.7,'linxia'],['牡蛎','鱼虾海鲜',184.5,'muli shenghao'],['贻贝','鱼虾海鲜',292.5,'yibei'],['蛤蜊','鱼虾海鲜',145.5,'geli'],['雪蟹','鱼虾海鲜',136.4,'xuexie'],['帝王蟹','鱼虾海鲜',99.6,'diwangxie'],['海参','鱼虾海鲜',5.5,'haishen'],['海胆','鱼虾海鲜',137.3,'haidan'],['鱼子酱','鱼虾海鲜',94.7,'yuzijiang'],['飞鱼籽','鱼虾海鲜',67.8,'feiyuzi'],['鲑鱼籽（Ikura）','鱼虾海鲜',3.7,'guiyuzi'],
    ['魔芋','其他',0.3,'moyu'],['巧克力','零食糕点',8.1,'qiaokeli'],['蜂蜜','其他',0.9,'fengmi'],['番茄酱','其他',10.5,'fanqiejiang'],['蛋黄酱','其他',0.6,'danhuangjiang'],['红味噌','其他',63.5,'weiceng'],['白味噌','其他',48.8,'weiceng'],['酱油','其他',45.2,'jiangyou'],
    // National Health Commission 2024 guideline, Appendix 1 Table 1-2, drawn from China Food Composition 2019.
    ['薯片','零食糕点',32,'shupian'],['饼干','零食糕点',11,'binggan'],['爆米花','零食糕点',20,'baomihua'],['锅巴','零食糕点',73,'guoba'],['绿豆糕','零食糕点',56,'lvdugao'],['月饼','零食糕点',29,'yuebing'],['雪饼','零食糕点',28,'xuebing'],['麻花','零食糕点',39,'mahua'],['虎皮糕','零食糕点',13,'hupigao'],['长白糕','零食糕点',13,'changbaigao'],['油炸糕','零食糕点',21,'youzhagao'],['黑芝麻糊','零食糕点',47,'heizhima'],
    // 2024 National Health Commission diet guideline, Appendix 1 Table 1-2. Append only to keep saved IDs stable.
    ["黑米","谷物",63,"heimi"],
    ["燕麦","谷物",59,"yanmai"],
    ["面包（带皮）","谷物",51,"mianbaodaipi"],
    ["糯米","谷物",50,"nuomi"],
    ["面包（去皮）","谷物",50,"mianbaoqupi"],
    ["江米","谷物",48,"jiangmi"],
    ["煎饼（玉米味）","谷物",46,"jianbingyumiwei"],
    ["花卷","谷物",45,"huajuan"],
    ["大米","谷物",44,"dami"],
    ["全麦粉","谷物",42,"quanmaifen"],
    ["富强粉","谷物",37,"fuqiangfen"],
    ["煎饼（大米味）","谷物",36,"jianbingdamiwei"],
    ["糙米","谷物",35,"caomi"],
    ["荞麦","谷物",34,"qiaomai"],
    ["红米","谷物",33,"hongmi"],
    ["粳米","谷物",31,"jingmi"],
    ["烧饼","谷物",27,"shaobing"],
    ["油饼","谷物",27,"youbing"],
    ["馒头","谷物",27,"mantou"],
    ["面粉","谷物",26,"mianfen"],
    ["地瓜","薯类",13,"digua"],
    ["马铃薯","薯类",13,"malingshu"],
    ["木薯","薯类",10,"mushu"],
    ["土豆淀粉","薯类",5,"tudoudianfen"],
    ["拉皮","薯类",3,"lapi"],
    ["黄豆","豆类坚果",218,"huangdou"],
    ["绿豆","豆类坚果",196,"lvdou"],
    ["微豆","豆类坚果",175,"weidou"],
    ["黑豆","豆类坚果",170,"heidou"],
    ["豆粉","豆类坚果",167,"doufen"],
    ["红小豆","豆类坚果",156,"hongxiaodou"],
    ["白芸豆","豆类坚果",125,"baiyundou"],
    ["花芸豆","豆类坚果",118,"huayundou"],
    ["豆腐渣","豆类坚果",109,"doufuzha"],
    ["内酯豆腐","豆类坚果",100,"neizhidoufu"],
    ["干豆腐（南豆腐）","豆类坚果",94,"gandoufunandoufu"],
    ["豆制品","豆类坚果",89,"douzhipin"],
    ["水豆腐（北豆腐）","豆类坚果",68,"shuidoufubeidoufu"],
    ["熟豆浆（甜）","豆类坚果",29,"shudoujiangtian"],
    ["豇豆角","蔬菜",45,"jiangdoujiao"],
    ["香椿","蔬菜",40,"xiangchun"],
    ["豆角","蔬菜",40,"doujiao"],
    ["茴香","蔬菜",38,"huixiang"],
    ["黄花菜（干）","蔬菜",32,"huanghuacaigan"],
    ["大葱","蔬菜",31,"dacong"],
    ["南瓜","蔬菜",29,"nangua"],
    ["黄豆芽","蔬菜",29,"huangdouya"],
    ["茭白","蔬菜",23,"jiaobai"],
    ["蛇瓜","蔬菜",23,"shegua"],
    ["四季豆","蔬菜",23,"sijidou"],
    ["空心菜","蔬菜",22,"kongxincai"],
    ["香芋（生）","蔬菜",21,"xiangyusheng"],
    ["芥蓝","蔬菜",19,"jielan"],
    ["菜心","蔬菜",17,"caixin"],
    ["油菜","蔬菜",17,"youcai"],
    ["山药（生）","蔬菜",15,"shanyaosheng"],
    ["倭瓜","蔬菜",15,"wogua"],
    ["芋头（生）","蔬菜",15,"yutousheng"],
    ["茼蒿","蔬菜",15,"tonghao"],
    ["丝瓜","蔬菜",14,"sigua"],
    ["黄花菜（鲜）","蔬菜",14,"huanghuacaixian"],
    ["水萝卜","蔬菜",14,"shuiluobo"],
    ["竹笋","蔬菜",13,"zhusun"],
    ["油麦菜","蔬菜",13,"youmaicai"],
    ["鲍鱼菇（干）","菌菇",424,"baoyugugan"],
    ["榆黄蘑（干）","菌菇",415,"yuhuangmogan"],
    ["香菇（干,花菇）","菌菇",357,"xiangguganhuagu"],
    ["茶树菇（干）","菌菇",293,"chashugugan"],
    ["竹荪（干）","菌菇",285,"zhusungan"],
    ["元蘑（干）","菌菇",267,"yuanmogan"],
    ["海苔","海藻",249,"haitai"],
    ["姬松茸（干）","菌菇",226,"jisongronggan"],
    ["滑子蘑（干）","菌菇",205,"huazimogan"],
    ["白灵菇（干）","菌菇",201,"bailinggugan"],
    ["榛蘑（干）","菌菇",186,"zhenmogan"],
    ["猴头菇（干）","菌菇",178,"houtougugan"],
    ["裙带菜（干）[海芥菜]","海藻",136,"qundaicaiganhaijiecai"],
    ["银耳（干）","菌菇",124,"yinergan"],
    ["杏鲍蘑（鲜）","菌菇",94,"xingbaomoxian"],
    ["海木耳（干）","海藻",90,"haimuergan"],
    ["平菇（鲜）","菌菇",89,"pingguxian"],
    ["滑子蘑（鲜,熟）","菌菇",84,"huazimoxianshu"],
    ["滑子蘑（鲜）","菌菇",73,"huazimoxian"],
    ["鸡腿蘑（干）","菌菇",68,"jituimogan"],
    ["菇娘","水果",25,"guniang"],
    ["荔枝（干）","水果",20,"lizhigan"],
    ["桃","水果",14,"tao"],
    ["大枣","水果",13,"dazao"],
    ["大芒果","水果",12,"damangguo"],
    ["樱桃","水果",11,"yingtao"],
    ["菠萝","水果",11,"boluo"],
    ["杨梅","水果",10,"yangmei"],
    ["蜜橘","水果",9,"miju"],
    ["提子","水果",9,"tizi"],
    ["巨峰葡萄","水果",8,"jufengputao"],
    ["伊丽莎白瓜","水果",7,"yilishabaigua"],
    ["香瓜","水果",7,"xianggua"],
    ["马奶葡萄","水果",7,"manaiputao"],
    ["龙眼（干）[桂圆]","水果",7,"longyanganguiyuan"],
    ["西瓜","水果",6,"xigua"],
    ["苹果","水果",1,"pingguo"],
    ["李子","水果",5,"lizi"],
    ["火龙果","水果",13,"huolongguo"],
    ["香梨","水果",5,"xiangli"],
    ["花生（熟）","豆类坚果",85,"huashengshu"],
    ["腰果（熟）","豆类坚果",80,"yaoguoshu"],
    ["野生榛子（熟）","豆类坚果",76,"yeshengzhenzishu"],
    ["松子（熟）","豆类坚果",75,"songzishu"],
    ["开心果（熟）","豆类坚果",70,"kaixinguoshu"],
    ["白芝麻（熟）","豆类坚果",66,"baizhimashu"],
    ["南瓜子（熟）","豆类坚果",61,"nanguazishu"],
    ["大杏仁（熟）","豆类坚果",45,"daxingrenshu"],
    ["黑芝麻（熟）","豆类坚果",43,"heizhimashu"],
    ["开口大榛子（熟）","豆类坚果",42,"kaikoudazhenzishu"],
    ["核桃（熟）","豆类坚果",40,"hetaoshu"],
    ["鹅肝","肉类内脏",377,"egan"],
    ["鸭肠（熟）","肉类内脏",346,"yachangshu"],
    ["鸭胗（熟）","肉类内脏",316,"yazhenshu"],
    ["猪肥肠（熟）","肉类内脏",296,"zhufeichangshu"],
    ["猪肺","肉类内脏",272,"zhufei"],
    ["鹅心（熟）","肉类内脏",259,"exinshu"],
    ["猪肚（熟）","肉类内脏",252,"zhudushu"],
    ["猪肾","肉类内脏",239,"zhushen"],
    ["猪胰","肉类内脏",234,"zhuyi"],
    ["鸡肚（熟）","肉类内脏",229,"jidushu"],
    ["羊肝（生）","肉类内脏",228,"yanggansheng"],
    ["鸭脑（熟）","肉类内脏",227,"yanaoshu"],
    ["羊肝（熟）","肉类内脏",227,"yangganshu"],
    ["羊肉串（熟）","肉类内脏",223,"yangrouchuanshu"],
    ["鸡肉（鸡胸）","肉类内脏",208,"jiroujixiong"],
    ["烧鸡（熟）","肉类内脏",188,"shaojishu"],
    ["猪舌（熟）","肉类内脏",186,"zhusheshu"],
    ["鹅胗（熟）","肉类内脏",182,"ezhenshu"],
    ["乌鸡肉（生）","肉类内脏",173,"wujirousheng"],
    ["猪心","肉类内脏",170,"zhuxin"],
    ["鹅胗（生）","肉类内脏",169,"ezhensheng"],
    ["鸡心","肉类内脏",168,"jixin"],
    ["乌鸡肉（熟）","肉类内脏",159,"wujiroushu"],
    ["兔肉（熟）","肉类内脏",148,"turoushu"],
    ["鹅脑（熟）","肉类内脏",140,"enaoshu"],
    ["猪肉","肉类内脏",138,"zhurou"],
    ["猪手（熟）","肉类内脏",134,"zhushoushu"],
    ["牛肉干","肉类内脏",127,"niurougan"],
    ["叉烧肉（熟）","肉类内脏",124,"chashaoroushu"],
    ["驴肉（熟）","肉类内脏",117,"lvroushu"],
    ["鲅鱼（烤）","鱼虾海鲜",452,"bayukao"],
    ["烤虾","鱼虾海鲜",389,"kaoxia"],
    ["面条鱼（干）","鱼虾海鲜",383,"miantiaoyugan"],
    ["干对虾","鱼虾海鲜",349,"ganduixia"],
    ["干虾仁","鱼虾海鲜",345,"ganxiaren"],
    ["毛蚶（熟）","鱼虾海鲜",343,"maohanshu"],
    ["生蚝","鱼虾海鲜",282,"shenghao"],
    ["海兔","鱼虾海鲜",266,"haitu"],
    ["江虾（熟）","鱼虾海鲜",265,"jiangxiashu"],
    ["凤尾鱼（香辣）","鱼虾海鲜",263,"fengweiyuxiangla"],
    ["皮皮虾（生）","鱼虾海鲜",254,"pipixiasheng"],
    ["泥鳅鱼","鱼虾海鲜",247,"niqiuyu"],
    ["鱿鱼","鱼虾海鲜",244,"youyu"],
    ["江虾（生）","鱼虾海鲜",231,"jiangxiasheng"],
    ["鳕鱼（烤）","鱼虾海鲜",230,"xueyukao"],
    ["海鲈鱼","鱼虾海鲜",227,"hailuyu"],
    ["海米（小虾米）","鱼虾海鲜",220,"haimixiaoxiami"],
    ["黑鱼（熟）","鱼虾海鲜",214,"heiyushu"],
    ["鸦片鱼","鱼虾海鲜",211,"yapianyu"],
    ["蚬子（熟）","鱼虾海鲜",206,"xianzishu"],
    ["鸳鸯贝","鱼虾海鲜",202,"yuanyangbei"],
    ["鲟鱼（熟）","鱼虾海鲜",202,"xunyushu"],
    ["皮皮虾（熟）","鱼虾海鲜",200,"pipixiashu"],
    ["八爪鱼","鱼虾海鲜",198,"bazhaoyu"],
    ["红头鱼","鱼虾海鲜",195,"hongtouyu"],
    ["牡蛎（熟）","鱼虾海鲜",193,"mulishu"],
    ["蛏子（熟）","鱼虾海鲜",193,"chengzishu"],
    ["干贝","鱼虾海鲜",193,"ganbei"],
    ["鲫鱼（熟）","鱼虾海鲜",190,"jiyushu"],
    ["鱼片（烤）","鱼虾海鲜",188,"yupiankao"],
    ["基围虾（生）","鱼虾海鲜",187,"jiweixiasheng"],
    ["鲶鱼","鱼虾海鲜",187,"nianyu"],
    ["鱼肝","鱼虾海鲜",185,"yugan"],
    ["河蟹黄（熟）","鱼虾海鲜",182,"hexiehuangshu"],
    ["青虾","鱼虾海鲜",180,"qingxia"],
    ["蚬子","鱼虾海鲜",180,"xianzi"],
    ["河蟹黄（生）","鱼虾海鲜",180,"hexiehuangsheng"],
    ["深海鲐鱼（酱汁）","鱼虾海鲜",179,"shenhaitaiyujiangzhi"],
    ["鲽鱼","鱼虾海鲜",175,"dieyu"],
    ["基围虾（熟）","鱼虾海鲜",174,"jiweixiashu"],
    ["小龙虾","鱼虾海鲜",174,"xiaolongxia"],
    ["干鲍鱼","鱼虾海鲜",171,"ganbaoyu"],
    ["黑鱼","鱼虾海鲜",169,"heiyu"],
    ["鱼片","鱼虾海鲜",169,"yupian"],
    ["鲜贝","鱼虾海鲜",167,"xianbei"],
    ["河蟹肉（生）","鱼虾海鲜",167,"hexierousheng"],
    ["河鲈鱼（熟）","鱼虾海鲜",165,"heluyushu"],
    ["黄花鱼","鱼虾海鲜",165,"huanghuayu"],
    ["海鲈鱼（熟）","鱼虾海鲜",165,"hailuyushu"],
    ["龙虾（澳洲）","鱼虾海鲜",163,"longxiaaozhou"],
    ["草鱼（熟）","鱼虾海鲜",162,"caoyushu"],
    ["刀鱼","鱼虾海鲜",161,"daoyu"],
    ["白鱼（熟）","鱼虾海鲜",160,"baiyushu"],
    ["鲫鱼","鱼虾海鲜",154,"jiyu"],
    ["白鱼","鱼虾海鲜",153,"baiyu"],
    ["鹌鹑蛋（熟）","蛋奶",7,"anchundanshu"],
    ["松花蛋（熟,鸭蛋,皮蛋）","蛋奶",1,"songhuadanshuyadanpidan"],
    ["鹅蛋（熟）","蛋奶",1,"edanshu"],
    ["鸡蛋（熟）","蛋奶",1,"jidanshu"],
    ["水饺（三鲜馅）","速食食品",145,"shuijiaosanxianxian"],
    ["饺子（猪肉芹菜）","速食食品",56,"jiaozizhurouqincai"],
    ["饺子（猪肉香菇馅）","速食食品",42,"jiaozizhurouxiangguxian"],
    ["南瓜汁","饮料",3,"nanguazhi"],
    ["芒果味果肉果汁","饮料",3,"mangguoweiguorouguozhi"],
    ["菠萝汁","饮料",2,"boluozhi"],
    ["山楂汁","饮料",2,"shanzhazhi"],
    ["冰红茶","饮料",1,"binghongcha"],
    ["绿茶","饮料",1,"lvcha"],
    ["沙棘汁","饮料",1,"shajizhi"],
    ["橙汁","饮料",1,"chengzhi"],
    ["苹果汁","饮料",1,"pingguozhi"],
    ["杏仁露","饮料",1,"xingrenlu"],
    ["雪碧","饮料",1,"xuebi"]
,
    // Kaneko et al. 2014 Table 7; snacks without verified measurements are kept explicitly unknown.
    ["油炸米饼","零食糕点",14.1,"youzhamibing","Kaneko 研究"],
    ["蛋糕","零食糕点",null,"dangao","暂无来源"],
    ["奶油蛋糕","零食糕点",null,"naiyoudangao","暂无来源"],
    ["海绵蛋糕","零食糕点",null,"haimiandangao","暂无来源"],
    ["戚风蛋糕","零食糕点",null,"qifengdangao","暂无来源"],
    ["芝士蛋糕","零食糕点",null,"zhishidangao","暂无来源"],
    ["蛋挞","零食糕点",null,"danta","暂无来源"],
    ["曲奇饼干","零食糕点",null,"quqi","暂无来源"],
    ["威化饼干","零食糕点",null,"weihua","暂无来源"],
    ["苏打饼干","零食糕点",null,"sudabinggan","暂无来源"],
    ["夹心饼干","零食糕点",null,"jiaxinbinggan","暂无来源"],
    ["蛋卷","零食糕点",null,"danjuan","暂无来源"],
    ["沙琪玛","零食糕点",null,"shaqima","暂无来源"],
    ["桃酥","零食糕点",null,"taosu","暂无来源"],
    ["老婆饼","零食糕点",null,"laopobing","暂无来源"],
    ["蛋黄酥","零食糕点",null,"danhuangsu","暂无来源"],
    ["泡芙","零食糕点",null,"paofu","暂无来源"],
    ["甜甜圈","零食糕点",null,"tiantianquan","暂无来源"],
    ["麻薯","零食糕点",null,"mashu","暂无来源"],
    ["牛轧糖","零食糕点",null,"niuzhatang","暂无来源"],
    ["软糖","零食糕点",null,"ruantang","暂无来源"],
    ["果冻","零食糕点",null,"guodong","暂无来源"],
    ["冰淇淋","零食糕点",null,"bingqilin","暂无来源"],
    ["雪糕","零食糕点",null,"xuegao","暂无来源"],
    ["肉松饼","零食糕点",null,"rousongbing","暂无来源"]
,
    // National Health Commission 2024 guideline, Appendix 1 Table 1-2; append to retain saved record IDs.
    ["高筋粉","谷物",21,"gaojinfen","食养指南 2024"],
    ["挂面","谷物",21,"guamian","食养指南 2024"],
    ["小米","谷物",20,"xiaomi","食养指南 2024"],
    ["玉米面发糕","谷物",19,"yumimianfagao","食养指南 2024"],
    ["油条","谷物",19,"youtiao","食养指南 2024"],
    ["肉粽子","谷物",18,"rouzongzi","食养指南 2024"],
    ["黄米","谷物",16,"huangmi","食养指南 2024"],
    ["高粱米","谷物",15,"gaoliangmi","食养指南 2024"],
    ["薏米","谷物",15,"yimi","食养指南 2024"],
    ["玉米面","谷物",12,"yumimian","食养指南 2024"],
    ["粽子","谷物",12,"zongzi","食养指南 2024"],
    ["番薯粉干","薯类",2,"fanshufengan","食养指南 2024"],
    ["粉条","薯类",2,"fentiao","食养指南 2024"],
    ["香芋（熟）","蔬菜",12,"xiangyushu","食养指南 2024"],
    ["莴笋","蔬菜",12,"wosun","食养指南 2024"],
    ["绿豆芽","蔬菜",11,"lvdouya","食养指南 2024"],
    ["白萝卜","蔬菜",11,"bailuobo","食养指南 2024"],
    ["莲藕","蔬菜",10,"lianou","食养指南 2024"],
    ["尖椒","蔬菜",6,"jianjiao","食养指南 2024"],
    ["芹菜（茎）","蔬菜",5,"qincaijing","食养指南 2024"],
    ["冬瓜","蔬菜",1,"donggua","食养指南 2024"],
    ["金针菇（鲜）","菌菇",59,"jinzhenguxian","食养指南 2024"],
    ["茶树菇（鲜）","菌菇",48,"chashuguxian","食养指南 2024"],
    ["白灵菇（鲜）","菌菇",39,"bailingguxian","食养指南 2024"],
    ["木耳（发后）","菌菇",38,"muerfahou","食养指南 2024"],
    ["香菇（鲜）","菌菇",37,"xiangguxian","食养指南 2024"],
    ["口蘑（鲜）","菌菇",50,"koumoxian","食养指南 2024"],
    ["海带根","海藻",17,"haidaigen","食养指南 2024"],
    ["杏","水果",5,"xing","食养指南 2024"],
    ["砂糖橘","水果",5,"shatangju","食养指南 2024"],
    ["木瓜","水果",4,"mugua","食养指南 2024"],
    ["栗子（熟）","豆类坚果",35,"lizishu","食养指南 2024"],
    ["碧根果（熟）","豆类坚果",32,"bigenguoshu","食养指南 2024"],
    ["葵花子（熟）","豆类坚果",27,"kuihuazishu","食养指南 2024"],
    ["夏威夷果（熟）","豆类坚果",26,"xiaweiyiguoshu","食养指南 2024"],
    ["杏仁（熟）","豆类坚果",32,"xingrenshu","食养指南 2024"],
    ["猪耳朵（熟）","肉类内脏",114,"zhuerduoshu","食养指南 2024"],
    ["羊肉（生）","肉类内脏",109,"yangrousheng","食养指南 2024"],
    ["牛肉","肉类内脏",105,"niurou","食养指南 2024"],
    ["火腿罐头","肉类内脏",103,"huotuiguantou","食养指南 2024"],
    ["午餐肉罐头","肉类内脏",94,"wucanrouguantou","食养指南 2024"],
    ["牛肉火腿肠","肉类内脏",85,"niurouhuotuichang","食养指南 2024"],
    ["猪肉松","肉类内脏",76,"zhurousong","食养指南 2024"],
    ["牛肉松","肉类内脏",71,"niurousong","食养指南 2024"],
    ["猪血","肉类内脏",40,"zhuxue","食养指南 2024"],
    ["蛏子","鱼虾海鲜",149,"chengzi","食养指南 2024"],
    ["河蟹（生）","鱼虾海鲜",147,"hexiesheng","食养指南 2024"],
    ["河蟹肉（熟）","鱼虾海鲜",144,"hexieroushu","食养指南 2024"],
    ["鲢鱼","鱼虾海鲜",141,"lianyu","食养指南 2024"],
    ["大马哈鱼（熏熟）","鱼虾海鲜",147,"damahayuxunshu","食养指南 2024"],
    ["鱼肉松","鱼虾海鲜",131,"yurousong","食养指南 2024"],
    ["比目鱼（熟）","鱼虾海鲜",134,"bimuyushu","食养指南 2024"],
    ["草鱼","鱼虾海鲜",134,"caoyu","食养指南 2024"],
    ["金昌鱼","鱼虾海鲜",130,"jinchangyu","食养指南 2024"],
    ["武昌鱼","鱼虾海鲜",128,"wuchangyu","食养指南 2024"],
    ["鳝鱼","鱼虾海鲜",127,"shanyu","食养指南 2024"],
    ["罗非鱼","鱼虾海鲜",126,"luofeiyu","食养指南 2024"],
    ["桂鱼","鱼虾海鲜",121,"guiyu","食养指南 2024"],
    ["大闸蟹（熟）","鱼虾海鲜",121,"dazhaxieshu","食养指南 2024"],
    ["鲟鱼","鱼虾海鲜",114,"xunyu","食养指南 2024"],
    ["鲜鲍鱼（熟）","鱼虾海鲜",112,"xianbaoyushu","食养指南 2024"],
    ["即食鲍鱼","鱼虾海鲜",110,"jishibaoyu","食养指南 2024"],
    ["甲鱼","鱼虾海鲜",110,"jiayu","食养指南 2024"],
    ["鱿鱼丝","鱼虾海鲜",106,"youyusi","食养指南 2024"],
    ["比目鱼","鱼虾海鲜",104,"bimuyu","食养指南 2024"],
    ["鲜鲍鱼","鱼虾海鲜",102,"xianbaoyu","食养指南 2024"],
    ["鲜对虾","鱼虾海鲜",101.5,"xianduixia","食养指南 2024"],
    ["多宝鱼","鱼虾海鲜",70,"duobaoyu","食养指南 2024"],
    ["银鱼","鱼虾海鲜",23,"yinyu","食养指南 2024"],
    ["海蜇丝","鱼虾海鲜",9,"haizhesi","食养指南 2024"],
    ["奶粉","蛋奶",4,"naifen","食养指南 2024"],
    ["方便面","速食食品",36,"fangbianmian","食养指南 2024"]
  ];
  const page = window.flRegisterToolPage('pagePurine', `<div class="tool-page" id="pagePurine"><div class="tool-header"><button class="back-btn" onclick="backFromTool()"><span>←</span> 返回上一级</button></div><div class="breadcrumb"></div><div class="purine-wrap"><div class="common-block purine-heading"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13h18a8.5 8.5 0 0 1-17 0Z"/><path d="M5 20h14M8 11c-1.8-1.7-1-4.5 1.1-5.1.2 1.9 1.2 3.3 2.9 4.4M13 11c.1-3.6 2.4-5.7 5.4-5.8.2 3-1.4 5.2-4.2 5.8"/></svg><span>食物嘌呤查询</span></h3></div><div class="purine-tabs fl-segmented-control" role="group" aria-label="嘌呤工具"><span class="fl-segmented-thumb" aria-hidden="true"></span><button type="button" class="fl-segmented-option is-active" data-tab="foods" aria-pressed="true">食物图谱</button><button type="button" class="fl-segmented-option" data-tab="intake" aria-pressed="false">摄入记录 <span id="purineCount">0</span></button><button type="button" class="fl-segmented-option" data-tab="guide" aria-pressed="false">饮食与用药</button></div><section data-panel="foods"><details class="purine-data-note" aria-labelledby="purineDataNoteTitle"><summary class="purine-data-note-head"><span class="purine-data-note-icon" aria-hidden="true"><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M8.4 14.9C7.4 14 7 12.8 7 11a5 5 0 1 1 10 0c0 1.8-.4 3-1.4 3.9-.7.7-.9 1.3-1 2.1H9.4c-.1-.8-.3-1.4-1-2.1Z"/></svg></span><div><h2 id="purineDataNoteTitle">数据怎么看</h2><p>看数值时，也别忘了看食物的状态和份量。</p></div><span class="purine-data-note-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 10 5 5 5-5"/></svg></span></summary><div class="purine-data-note-content"><div class="purine-data-note-grid"><div><strong>同一种食物</strong><span>品种、部位和来源不同，测得的含量可能不同。</span></div><div><strong>干鲜有别</strong><span>干制后水分减少，每 100 g 的含量通常更集中。</span></div><div><strong>烹饪会改变数值</strong><span>嘌呤可溶于水，处理方式和汤汁都会影响实际摄入。</span></div><div><strong>份量很重要</strong><span>图谱按每 100 g 展示，摄入量还要结合实际吃了多少。</span></div><div><strong>不只是嘌呤</strong><span>酒精、含糖饮料和整体饮食习惯也值得留意。</span></div><div><strong>每个人不同</strong><span>食物嘌呤数值不能直接等同于血尿酸水平。</span></div></div><p class="purine-data-note-foot">数值为样本参考；「暂无数据」的食物不会计入摄入总量。</p></div></details><div class="purine-toolbar"><label class="purine-search search-box"><span class="purine-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 4.2 4.2"></path></svg></span><input id="purineSearch" type="search" placeholder="搜索食物名称或拼音，如豆腐 / doufu" aria-label="搜索食物"></label><div class="purine-selects"><label>分类<select id="purineCategory"><option value="">全部分类</option></select></label><label>嘌呤含量<select id="purineLevel"><option value="">全部等级</option><option value="0">极低 &lt; 50</option><option value="1">低 50–&lt;100</option><option value="2">中 100–&lt;200</option><option value="3">高 200–&lt;300</option><option value="4">极高 ≥ 300</option></select></label></div></div><div class="purine-list-head"><span id="purineResultCount"></span><span>按嘌呤含量从高到低 · mg / 100 g</span></div><div id="purineFoods" class="purine-foods"></div><p class="purine-hint">数值为研究样本的测量值，不同品种、部位和烹饪状态可能差异很大。干品请按干重计算；缺少状态说明的样本不应直接视为熟食。不同研究和样本的数值可能不同，实际食物与样本不完全一致时只能粗略参考。零食的配方与加工方式各异，嘌呤低也不代表糖、盐或油脂低。暂无数据的食物不参与摄入计算。</p></section><section data-panel="intake" hidden><div class="purine-total"><div><span>已记录食物的估算总量</span><strong><b id="purineTotal">0</b> <small>mg</small></strong><p>只计算已添加的食物，结果不代表全天全部摄入。</p></div><button id="purineClear" class="purine-plain" type="button">清空记录</button></div><div id="purineIntake" class="purine-intake"></div><p class="purine-hint">记录仅保存在此浏览器，当地日期变化时开始新的一天。食物称重状态应与图谱中的样本状态一致。</p><h3 class="purine-picker-title">添加食物</h3><div class="purine-toolbar"><label class="purine-search search-box"><span class="purine-search-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 4.2 4.2"></path></svg></span><input id="purineIntakeSearch" type="search" placeholder="搜索食物名称或拼音，如豆腐 / doufu" aria-label="搜索食物"></label><div class="purine-selects"><label>分类<select id="purineIntakeCategory"><option value="">全部分类</option></select></label><label>嘌呤含量<select id="purineIntakeLevel"><option value="">全部等级</option><option value="0">极低 &lt; 50</option><option value="1">低 50–&lt;100</option><option value="2">中 100–&lt;200</option><option value="3">高 200–&lt;300</option><option value="4">极高 ≥ 300</option></select></label></div></div><div class="purine-list-head"><span id="purineIntakeResultCount"></span><span>按嘌呤含量从高到低 · mg / 100 g</span></div><div id="purineIntakeFoods" class="purine-foods"></div></section><section data-panel="guide" hidden><div class="purine-guide-page">
  <div class="purine-guide-intro"><span class="purine-guide-kicker">饮食与用药</span><h2>把数字放在饮食里看</h2><p>食物嘌呤只是参考之一。尿酸水平还与身体代谢、肾脏排泄和生活习惯有关，管理需要结合个人情况。</p></div>
  <div class="purine-guide-grid">
    <section class="purine-guide-card"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13h18a8.5 8.5 0 0 1-17 0Z"/><path d="M5 20h14M8 11c-1.8-1.7-1-4.5 1.1-5.1.2 1.9 1.2 3.3 2.9 4.4M13 11c.1-3.6 2.4-5.7 5.4-5.8.2 3-1.4 5.2-4.2 5.8"/></svg> 日常怎么吃</h3><ul><li><strong>均衡搭配：</strong>食物多样，蔬菜、水果、谷物、奶类和蛋白质合理搭配。</li><li><strong>留意高嘌呤：</strong>动物内脏、部分海鲜和浓肉汤要控制摄入，关注份量与频率。</li><li><strong>饮品也重要：</strong>限制酒精和含糖饮料，饮水量应结合身体情况；有心肾疾病或限水要求时遵医嘱。</li><li><strong>不必只看嘌呤：</strong>豆类、蔬菜等植物性食物的影响与动物性食物并不完全相同，零食还要留意糖、盐和脂肪。</li></ul></section>
    <section class="purine-guide-card"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4v4a4 4 0 0 0 8 0V4M4.5 4h3M12.5 4h3M10 12v2a5 5 0 0 0 10 0v-1"/><circle cx="20" cy="11" r="2"/></svg> 发作时怎么办</h3><ul><li>关节突然红肿疼痛时，尽快联系医生；休息患处，避免关节承重，可用毛巾包裹冰袋短时冷敷。</li><li>如果关节疼痛伴发热、寒战或明显不适，尽快就医，排除关节感染等其他原因。</li><li>已有长期降尿酸治疗的人，发作时不要自行停药或改剂量，具体处理遵医嘱。</li></ul></section>
    <section class="purine-guide-card"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 4.5a5 5 0 0 1 7.1 7.1l-5 5a5 5 0 0 1-7.1-7.1l5-5ZM7 7l10 10"/></svg> 了解用药</h3><p>急性发作时的消炎止痛药，与用于长期降低尿酸的药物作用不同。医生会结合病情、肾功能和其他用药制定方案。</p><p>有痛风反复发作或正在降尿酸治疗时，应按医嘱复诊、检查尿酸；不要仅凭饮食记录自行开始、停用或调整药物。</p></section>
    <section class="purine-guide-card"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16M6 16v-4M11 16V7M16 16v-6M21 16V4"/></svg> 如何看懂图谱</h3><p>数值为每 100 g 样本的总嘌呤含量。五档按数值分组：极低 &lt;50、低 50–&lt;100、中 100–&lt;200、高 200–&lt;300、极高 ≥300 mg/100 g。</p><p>干品、鲜品和不同部位差异可能很大；估算时请用与样本状态一致的重量。数值为 0 表示来源记为 0 或未检出；「暂无数据」不参与摄入计算。</p></section>
  </div>
  <section class="purine-guide-sources"><h3><svg class="purine-line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5ZM4 21a2.5 2.5 0 0 1 2.5-2H20M8 7h8M8 10h8"/></svg> 数据与参考资料</h3><p>图谱整理自不同食物样本，结果仅为估算。食养指南与临床指南用于介绍饮食和治疗原则。</p><div class="purine-source-links"><a href="https://www.nhc.gov.cn/sps/c100088/202402/9ba512ba8e314a47a181db11d2fa188d.shtml" target="_blank" rel="noopener noreferrer">国家卫健委食养指南（2024） ↗</a><a href="https://www.jstage.jst.go.jp/article/bpb/37/5/37_b13-00967/_html" target="_blank" rel="noopener noreferrer">Kaneko 食物数据研究（2014） ↗</a><a href="https://www.mdpi.com/2072-6643/16/23/4066" target="_blank" rel="noopener noreferrer">Kaneko 食物数据研究（2024） ↗</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10563586/" target="_blank" rel="noopener noreferrer">美国风湿病学会痛风管理指南 ↗</a><a href="https://www.nhs.uk/conditions/gout/" target="_blank" rel="noopener noreferrer">NHS 痛风与发作时处理 ↗</a></div><p class="purine-guide-note">本工具仅供科普和估算，不能替代诊断或个体化治疗。</p></section>
</div></section></div></div>`);
  const control = page.querySelector('.purine-tabs');
  control.id='purineDockControl';
  const dockIcons={
    foods:'<path d="M3 12h18a9 9 0 0 1-18 0ZM6 20h12M8 10c-1.5-1.5-1-3.5.7-4.3.3 1.7 1.3 2.8 2.8 3.7M13 10c0-2.8 1.8-4.5 4-4.7.1 2.3-1 3.9-2.6 4.7"/>',
    intake:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    guide:'<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M12 10v7M8.5 13.5h7"/>'
  };
  control.querySelectorAll('.fl-segmented-option').forEach(button=>{
    const value=button.dataset.tab,count=button.querySelector('#purineCount');
    const title=value==='foods'?'食物图谱':value==='intake'?'摄入记录':'饮食与用药';
    button.innerHTML='<span class="home-dock-label"><svg class="home-dock-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+dockIcons[value]+'</svg><span class="home-dock-text">'+title+'</span></span>';
    if(count){count.classList.add('purine-count');button.querySelector('.home-dock-text').append(' ',count);}
  });
  const dock = document.createElement('nav');
  dock.className = 'home-category-dock home-main-category-dock purine-dock';
  dock.setAttribute('aria-label', '嘌呤工具');
  dock.hidden = true;
  dock.appendChild(control);
  document.body.appendChild(dock);
  window.flBindHomeDockInteractions?.(control,dock);
  const $ = s => page.querySelector(s) || dock.querySelector(s);
  let dockWasVisible=false;
  function syncDock(){const visible=getComputedStyle(page).display!=='none',becameVisible=visible&&!dockWasVisible;dockWasVisible=visible;if(typeof window.flSetDockVisible==='function')window.flSetDockVisible(dock,visible);else dock.hidden=!visible;if(becameVisible)requestAnimationFrame(()=>{if(!control.__flSegmentedControl?.state&&!control.classList.contains('is-glass-in-transit'))control.flSegmentedSync?.(control.querySelector('.is-active')?.dataset.tab||'foods');});}
  new MutationObserver(syncDock).observe(page,{attributes:true,attributeFilter:['style','class']});
  const dateKey = () => { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
  const key='fl_purine_intake_v1';
  let items=[]; let currentDate=dateKey();
  try { const saved=JSON.parse(localStorage.getItem(key)||'null'); if(saved && saved.date===currentDate && Array.isArray(saved.items)) items=saved.items.filter(x=>Number.isInteger(x.id)&&foods[x.id]&&Number.isFinite(x.grams)&&x.grams>=0&&x.grams<=10000); } catch (_) {}
  function checkDate(){if(currentDate!==dateKey()){currentDate=dateKey();items=[];save();}}
  function save(){try{localStorage.setItem(key,JSON.stringify({date:currentDate,items}));}catch(_){}}
  const levels=['极低','低','中','高','极高'];
  function level(v){return v<50?0:v<100?1:v<200?2:v<300?3:4;}
  function showTab(tab, options){page.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==tab);control.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===tab;b.classList.toggle('active',on);b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});checkDate();renderIntake();if(!options?.skipSync&&control.flSegmentedSync)control.flSegmentedSync(tab);}
  [...new Set(foods.map(f=>f[1]))].forEach(c=>{['#purineCategory','#purineIntakeCategory'].forEach(selector=>{const o=document.createElement('option');o.value=c;o.textContent=c;$(selector).append(o);});});
  const snackFoods = new Set(['杏仁','花生','核桃','花生（熟）','腰果（熟）','野生榛子（熟）','松子（熟）','开心果（熟）','白芝麻（熟）','南瓜子（熟）','大杏仁（熟）','黑芝麻（熟）','开口大榛子（熟）','核桃（熟）','荔枝（干）','龙眼（干）[桂圆]','牛肉干']);
  function renderFoods(intake=false){
    const prefix=intake?'purineIntake':'purine';
    const q=$('#'+prefix+'Search').value.trim().toLowerCase(),cat=$('#'+prefix+'Category').value,lev=$('#'+prefix+'Level').value;
    const found=foods.map((f,id)=>({f,id})).filter(({f})=>(!q||(f[0]+f[3]).toLowerCase().includes(q))&&(!cat||f[1]===cat||(cat==='零食糕点'&&snackFoods.has(f[0])))&&(lev===''||(f[2]!==null&&level(f[2])===Number(lev)))).sort((a,b)=>(a.f[2]===null)-(b.f[2]===null)||(b.f[2]??0)-(a.f[2]??0)||a.id-b.id);
    $('#'+prefix+'ResultCount').textContent=`找到 ${found.length} 种食物`;
    $('#'+prefix+'Foods').innerHTML=found.length?found.map(({f,id})=>{
      const known=f[2]!==null;
      const source=f[4]||(id>=170?'食养指南 2024':'Kaneko 研究');
      return `<article class="purine-food"><div><span class="purine-food-cat">${f[1]} · ${source}</span><h3>${f[0]}</h3><span class="purine-badge ${known?'l'+level(f[2]):'purine-badge-unknown'}">${known?levels[level(f[2])]+'嘌呤':'暂无数据'}</span></div><div class="purine-food-right">${known?`<strong>${f[2]}</strong><small>mg / 100 g</small>${intake?`<button type="button" data-add="${id}" aria-label="添加${f[0]}到摄入记录">＋ 添加</button>`:''}`:'<small>未找到可核对的数值</small>'}</div></article>`;
    }).join(''):'<div class="purine-empty">没有找到食物，试试其他关键词或分类。</div>';
  }
  function renderIntake(){checkDate();dock.querySelectorAll('.purine-count').forEach(count=>count.textContent=items.length);const total=items.reduce((a,x)=>a+foods[x.id][2]*x.grams/100,0);$('#purineTotal').textContent=Number(total.toFixed(1));$('#purineIntake').innerHTML=items.length?items.map((x,i)=>`<div class="purine-entry"><div><strong>${foods[x.id][0]}</strong><small>${foods[x.id][2]} mg / 100 g · 估算 ${Number((foods[x.id][2]*x.grams/100).toFixed(1))} mg</small></div><label><input type="number" min="0" max="10000" step="1" value="${x.grams}" data-grams="${i}" aria-label="${foods[x.id][0]}克数"> g</label><button type="button" data-remove="${i}" aria-label="移除${foods[x.id][0]}">×</button></div>`).join(''):'<div class="purine-empty">还没有记录，从下方选择食物添加吧。</div>';}
  page.addEventListener('click',e=>{const tab=e.target.closest('[data-tab],[data-goto]');if(tab)showTab(tab.dataset.tab||tab.dataset.goto);const add=e.target.closest('[data-add]');if(add){checkDate();const id=Number(add.dataset.add);if(!foods[id]||foods[id][2]===null)return;const existing=items.find(x=>x.id===id);if(existing)existing.grams=Math.min(10000,existing.grams+100);else items.push({id,grams:100});save();renderIntake();add.textContent='✓ 已添加';setTimeout(()=>{if(add.isConnected)add.textContent='＋ 添加';},1000);}const remove=e.target.closest('[data-remove]');if(remove){items.splice(Number(remove.dataset.remove),1);save();renderIntake();}});
  page.addEventListener('change',e=>{if(e.target.matches('[data-grams]')){const i=Number(e.target.dataset.grams);const v=Number(e.target.value);if(items[i]){items[i].grams=e.target.value!==''&&Number.isFinite(v)?Math.max(0,Math.min(10000,v)):0;e.target.value=items[i].grams;const f=foods[items[i].id];e.target.closest('.purine-entry').querySelector('small').textContent=f[2]+' mg / 100 g · 估算 '+Number((f[2]*items[i].grams/100).toFixed(1))+' mg';$('#purineTotal').textContent=Number(items.reduce((a,x)=>a+foods[x.id][2]*x.grams/100,0).toFixed(1));}save();}});
  $('#purineClear').addEventListener('click',()=>{items=[];save();renderIntake();});
  ['Search','Category','Level'].forEach(suffix=>{['purine','purineIntake'].forEach(prefix=>$('#'+prefix+suffix).addEventListener(suffix==='Search'?'input':'change',()=>renderFoods(prefix==='purineIntake')));});
  window.addEventListener('fl:tool-page-enter',e=>{if(e.detail&&e.detail.name==='purine'){renderIntake();syncDock();if(typeof window.flInitSegmentedControl==='function'){window.flInitSegmentedControl(control,{liquid:true,getThumbExtraWidth:window.flHomeDockExtraWidth,getValue:()=>control.querySelector('.is-active')?.dataset.tab||'foods',getOptionValue:option=>option.dataset.tab,handleClick:true,onChange:tab=>showTab(tab,{skipSync:true})});requestAnimationFrame(()=>control.flSegmentedSync?.(control.querySelector('.is-active')?.dataset.tab||'foods'));}}});
  (function initDataNote(){
    const note=$('.purine-data-note'),summary=note.querySelector('summary'),content=note.querySelector('.purine-data-note-content');
    let animation=null, targetOpen=note.open;
    summary.addEventListener('click',function(event){
      event.preventDefault();
      const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const current=note.open?content.getBoundingClientRect().height:0;
      targetOpen=!targetOpen;
      if(animation){animation.cancel();animation=null;}
      if(reduce||typeof content.animate!=='function'){note.open=targetOpen;note.classList.toggle('is-closing',false);return;}
      if(targetOpen)note.open=true;
      note.classList.toggle('is-closing',!targetOpen);
      const full=content.scrollHeight;
      animation=content.animate([{height:current+'px',opacity:current>0?1:0},{height:(targetOpen?full:0)+'px',opacity:targetOpen?1:0}],{duration:280,easing:'cubic-bezier(.22,.8,.25,1)'});
      animation.onfinish=function(){note.open=targetOpen;note.classList.remove('is-closing');animation=null;};
    });
  })();
  renderFoods();renderFoods(true);renderIntake();
})();
