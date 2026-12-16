# groupC v3(导游字段)事实核查记录

范围:11122 437394 437397 437881 435809 436105 437869 435844 436838 437826,新增 use / price / precious / collectors / siblings / terms / nearby / quick / script / people / worldThen / expertEye / trivia / familiar。
未改 howToSee(11122、437881、435809 按要求一字未动;其余作品的 howToSee 也没动)。

## 总体说明(请先读)
- 10 件作品的大都会页面都用 WebFetch 打开了,但每页的 Provenance / Catalogue Entry 栏都是空的,只拿到了元数据、credit line 和展签。所以 collectors 里的流转经过,除 credit line 外,大多来自一般知识,并写成“一般认为 / 据记载”的语气。
- 写作中途 WebFetch 配额(全部并行代理共用)耗尽,之后只打开了 2 个页面(Wikipedia《湾流》词条、The Art Newspaper 提香文章)。en.wikipedia.org 在 curl 里也被代理拦截。很多出处只核到搜索结果的**标题**(标题本身写着数字或事实),下面标 [标题级]。完全没核到的标 [一般知识],请重点复核。
- nearby 只用了 data/works/*.ts 里 gallery 字段相同或相近的作品(美国翼 760/771;欧洲绘画 6xx 号展厅)。

## 对已有文字的修正
- 437869 origin:“西班牙南部出生的摩尔裔男子” → “出生在西班牙南部的非洲裔男子”。依据:大都会页面写的是 “a man of African descent born in southern Spain”;2023 年大都会展览名就是 “Juan de Pareja, Afro-Hispanic Painter”(https://www.metmuseum.org/exhibitions/juan-de-pareja )。

## 湾流(11122)
- https://www.metmuseum.org/art/collection/search/11122 :1899 年,1906 年前重新修改;71.4 × 124.8 cm;Catharine Lorillard Wolfe Collection, Wolfe Fund, 1906;06.1234;767 号展厅;展签:人与自然冲突主题的顶点,甘蔗、湾流与跨大西洋奴隶贸易的联系;导览引用德里克·沃尔科特,说人物望向非洲。
- https://en.wikipedia.org/wiki/The_Gulf_Stream_(painting) (已打开):1885 年第一次去加勒比后的铅笔素描、水彩《漂流的船(鲨鱼)》、《湾流》习作;1889 年水彩《湾流》;1899 年《飓风过后》;1898 年 12 月至 1899 年 2 月在拿骚和佛罗里达;1900 年送宾夕法尼亚美术学院后退回,霍默修改,称深海的水“改进了很多”;修改内容:海水、帆、水线边的红色、船名 “Anna – Key West”、左上地平线的船;在卡内基学院要价 4000 美元;1906 年国家设计学院评审团请大都会购买;霍默说穿越湾流十次、人会被救;费城评论说观众发笑、称为“微笑的鲨鱼”。
- price:https://archive.seattletimes.com/archive/?date=19980505&slug=2749005 [标题级]:标题为 “Gates Pays More Than $30 Million For Painting By Winslow Homer -- Price For Seascape Reportedly Is Record For American Art”;画名 Lost on the Grand Banks 来自同一组搜索结果(Wikipedia 词条标题)。
- 凯瑞·詹姆斯·马歇尔《湾流》藏沃克艺术中心:https://walkerart.org/collections/artworks/gulf-stream [标题级];2022 年大都会霍默展的当代对话:https://metmuseum.org/exhibitions/listings/2022/winslow-homer/contemporary-dialogues [标题级]。删去了马歇尔作品的具体年份(未核到)。
- [一般知识]:霍默为《哈珀周刊》画插图、南北战争随军;1883 年定居普劳茨内克;终身未婚;沃尔夫 1887 年去世时遗赠藏画和基金;美西战争 1898;戊戌变法 1898、义和团兴起;海明威《老人与海》开篇写湾流;高更在塔希提(《我们向你致敬,玛利亚》1891 为本 app 作品 438821)。
- 删去:大都会 1906 年的购入价(常见说法 4500 美元,未核到)。

## 亚里士多德与荷马半身像(437394)
- https://www.metmuseum.org/art/collection/search/437394 :143.5 × 136.5 cm;credit line “Purchase, special contributions and funds given or bequeathed by friends of the Museum, 1961”;61.198;616 号展厅;为鲁福而作,1654 年夏运抵墨西拿;展签:订画时伦勃朗风格在阿姆斯特丹已不时兴;馆内最受称道的作品之一。
- price:1961 年约 230 万美元——已有文字也这么写;来源 https://fortune.com/2014/02/28/record-setting-art-sales-of-a-half-century/ 和 https://time.com/archive/6830386/art-million-dollar-master/ [标题级,未打开]。《旗手》1.75 亿欧元:https://www.guinnessworldrecords.com/world-records/646014-most-expensive-painting-by-rembrandt-in-private-sale 及 https://www.artnews.com/art-news/news/rijksmuseum-rembrandt-acquisition-dutch-government-rothschild-family-1234612963/ [标题级]。
- 《荷马》1663 年藏莫瑞泰斯:https://www.mauritshuis.nl/en/our-collection/artworks/584-homer 、https://en.wikipedia.org/wiki/Homer_Dictating_his_Verses [标题级]。
- [一般知识]:1961 年拍卖时属埃里克森家族(搜索 “Erickson” 时出现 Alfred W. Erickson House 页面,未打开);伦勃朗 1656 年破产;克伦威尔 1653 年任护国公;顺治十年;《论语》“不义而富且贵,于我如浮云”。
- 删去:鲁福付的价钱、埃里克森买入的年份和价格、《荷马》受损情况、亚历山大像的候选画作——都没核到。

## 自画像(437397)
- https://www.metmuseum.org/art/collection/search/437397 :1660 年;80.3 × 67.3 cm;Bequest of Benjamin Altman, 1913;616 号展厅;有签名和 1660 年款;约四十幅自画像、54 岁;厚涂塑造皱眉、眼袋、双下巴;去掉合成清漆后看出用笔杆刮出卷发。
- price:https://www.cnn.com/style/article/rembrandt-self-portrait-intl-scli-gbr/index.html [标题级]:“Rembrandt self-portrait sells for a record $18.7 million at Sotheby's”;1450 万英镑、2020 年 7 月、1632 年见于同组搜索标题(jakartapost “rare rembrandt sells for 14.5 million”;rte 2020/0728)。“1632 年”是一般知识,未打开原文。
- [一般知识]:亨德丽琪和提图斯 1660 年左右开公司让伦勃朗作为雇员;奥特曼创办 B. Altman 百货、未婚;弗里克 1658 年自画像、肯伍德宫自画像、伦敦国家美术馆 1669 年自画像;查理二世复辟 1660;康熙 1661 年即位;郑成功 1662 年收复台湾;苏轼《自题金山画像》。

## 持水壶的少女(437881)
- https://www.metmuseum.org/art/collection/search/437881 :约 1662 年;45.7 × 40.6 cm;Marquand Collection, Gift of Henry G. Marquand, 1889;89.15.21;614 号展厅;展签:在窗前用镀金银水壶和水盆梳洗,亚麻布保护衣服和头发;第一幅进入美国收藏的维米尔。
- price:https://www.theartnewspaper.com/2004/09/01/from-the-archive-|-£162-million-vermeer-led-patchy-sales [标题级];约 3000 万美元见 https://www.foxnews.com/story/vermeer-painting-sells-for-30m-at-auction [标题级];真伪争议见 https://news.artnet.com/market/did-authenticity-questions-bridle-vermeer-sale-57878 [标题级]。
- [一般知识]:大都会五幅维米尔的名称;《倒牛奶的女仆》(阿姆斯特丹)、《戴珍珠项链的女子》(柏林);马昆德 1889 年起任大都会董事会主席;范米格伦伪作;维米尔家庭、43 岁去世;托雷-比尔格重新发现他;热兰遮城 1662 年投降;代尔夫特蓝陶仿中国青花。
- 删去:“几十年来唯一一次公开拍卖”(改成“难得上拍”);“比报纸还小”。

## 收割者(435809)
- https://www.metmuseum.org/art/collection/search/435809 :1565 年;橡木板;含上、下、右加条 119 × 162 cm,原画面 116.5 × 159.5 cm;Rogers Fund, 1919;19.164;638 号展厅;展签:安特卫普商人为乡间别墅饭厅订的六幅季节组画;农民被画得有些理想化,迎合城里的富商;meta:1919 年售价低,部分因一战时艺术市场几近崩溃。
- price:没有可比记录,comps 为空。普拉多 2010–11 年购入《圣马丁节的酒》的价格(常见说法 700 万欧元)没有核到,没有写。
- [一般知识]:1594 年安特卫普市把组画献给恩斯特大公(写成“一般认为”);同组其余四幅的名称和藏地(维也纳三幅、布拉格罗布科维茨宫《干草收割》——https://en.wikipedia.org/wiki/The_Hay_Harvest [标题级]);约根林克收藏多幅勃鲁盖尔;1565 年乌达内塔找到返程航线 / 马尼拉大帆船;戚继光抗倭;《诗经·豳风·七月》。
- 删去:更早的具体收藏人和 1919 年的卖家。

## 苏格拉底之死(436105)
- https://www.metmuseum.org/art/collection/search/436105 :1787 年;129.5 × 196.2 cm;Catharine Lorillard Wolfe Collection, Wolfe Fund, 1931;31.45;634 号展厅;展签:大卫请教古物学者以求家具、服装准确;柏拉图是在提示《斐多篇》的作者,并不代表他在场;相关作品:克里同习作(约 1786–87)、约 1782 年构图稿、《拉瓦锡夫妇像》1788。
- price:comps 为空。https://www.washingtonpost.com/archive/lifestyle/1987/02/25/4-million-for-david-painting/b2aad81b-7b27-45c6-a7e2-0fc8e6b0b0ee/ 只看到标题 “$4 MILLION FOR DAVID PAINTING”,不知道是哪幅画、怎么成交的,没有用。
- [一般知识]:委托人特吕代纳·德·拉萨布利埃(搜索结果 Wikipedia 词条);特吕代纳兄弟在恐怖时期被处决(写成“据记载”);大卫投票处死路易十六、任拿破仑首席画家;《荷拉斯兄弟之誓》1784、《布鲁图斯》1789;美国宪法 1787;乾隆五十二年;谭嗣同“各国变法,无不从流血而成”。

## 胡安·德·帕雷哈像(437869)
- https://www.metmuseum.org/art/collection/search/437869 :1650 年;81.3 × 69.9 cm;credit line(Fletcher 和 Rogers 基金、de Groot 遗赠、交换及朋友捐赠,1971);1971.86;625 号展厅;展签:非洲裔、出生在西班牙南部,在委拉斯开兹家中被奴役至少二十年;1649–51 年同去意大利;早期传记说看过画的朋友们都赞叹它逼真;最迟 1654 年获得自由;后来在马德里成为成功的画家。
- price:https://www.semanticscholar.org/paper/Why-2,310,000-%5Bpounds%5D-for-a-Velazquez:-An-Auction-Yamey/801f6d912aa8f75ab4ba60651c0a450bbc2d8367 [标题级]:论文题目里就有 231 万英镑。
- 2023 年展览:https://www.metmuseum.org/exhibitions/juan-de-pareja [标题级]。帕雷哈《圣马太的召唤》藏普拉多:https://www.museodelprado.es/en/the-collection/art-work/the-calling-of-saint-matthew/a0dc9f61-993e-4cf0-98fd-8f5967b397e0 [标题级]。
- [一般知识]:佳士得 1970 年 11 月、维尔登斯坦拍得、当时的拍卖世界纪录;拉德纳伯爵家族旧藏;为腓力四世采购艺术品;英诺森十世像藏多利亚·潘菲利;帕雷哈生于安特克拉、在《圣马太的召唤》中画了自己并拿着写名字的纸条;多尔衮 1650 年去世。
- 删去:换算成美元的金额;英国收藏开始的年份。

## 音乐家们(435844)
- https://www.metmuseum.org/art/collection/search/435844 :1597 年;92.1 × 118.4 cm;Rogers Fund, 1952;52.81;620 号展厅;展签:丘比特让它成为音乐的寓言,同时反映真实的演奏和具体的模特;右起第二个少年是自画像;巴廖内的“一场音乐会,几个少年照着真人画得很好”;刚到罗马时让半身人物画出名的几幅画之一。
- price:https://www.thelocal.es/20240507/lost-caravaggio-to-go-on-display-in-spain-after-briton-buys-it-for-e36m [标题级];“差点以 1500 欧元卖掉”见 https://hyperallergic.com/original-caravaggio-almost-sold-for-just-1500/ 和 Olive Press 的标题 [标题级]。
- 大都会 1990 年出版物《A Caravaggio Rediscovered: The Lute Player》:https://www.metmuseum.org/ru/met-publications/a-caravaggio-rediscovered-the-lute-player [标题级]。
- [一般知识]:德尔·蒙特 1626 年去世、藏品 1628 年出售;20 世纪中期在英国重新出现(已有文字也这么写);《弹鲁特琴的人》一版藏埃尔米塔日;乌菲齐《酒神巴克斯》;明尼蒂(写成“推测”);卡拉瓦乔杀人逃亡、1610 年去世;万历二十五年 / 丁酉再乱;《牡丹亭》1598;《罗密欧与朱丽叶》1597 年第一四开本;利玛窦、徐光启《几何原本》。

## 算命者(436838)
- https://www.metmuseum.org/art/collection/search/436838 :约 1630 年代;101.9 × 123.5 cm;Rogers Fund, 1960;60.30;622 号展厅;右上角签名并写有他居住的小镇名;罗姆老妇;题材在北方因版画流行、在罗马因卡拉瓦乔出名;20 世纪中期才被发现;可能独立于卡拉瓦乔发展出构图;相关作品《忏悔的抹大拉的玛利亚》约 1640 年。
- price:https://www.theartnewspaper.com/2020/12/08/rare-georges-de-la-tour-painting-sells-for-record-euro43mthe-most-expensive-old-master-painting-ever-sold-at-auction-in-germany [标题级];伦佩茨(科隆):https://www.lempertz.com/en/press/masterworks-of-the-i-bischoff-collection-georges-de-la-tour.html [标题级]。拍品的画名没核到,所以没写。
- [一般知识]:出自法国私人收藏;卢浮宫《方块 A 作弊者》、金贝尔《梅花 A 作弊者》;卡拉瓦乔《算命者》两个版本;拉图尔获“国王的画家”头衔;三十年战争中洛林受战火破坏;《天工开物》1637;“三言”。
- 删去:“拉图尔事件”这个叫法、出口手续的细节、1960 年的价格。

## 维纳斯与阿多尼斯(437826)
- https://www.metmuseum.org/art/collection/search/437826 :1550 年代;106.7 × 133.4 cm;The Jules Bache Collection, 1949;49.7.16;608 号展厅;展签:提香称这类画为 poesie;维纳斯从背后描绘;受惊的丘比特;工作室画过多个版本,这一幅品质出众、出自提香本人。
- price:https://www.theartnewspaper.com/2022/10/21/a-painting-marketed-as-by-titianbut-also-attributed-to-his-workshopwill-be-offered-at-auction-in-december-for-8m (已打开):苏富比 2022 年 12 月 7 日“提香及工作室”版估价 800 万–1200 万英镑;1998 年在佳士得以 100 万–150 万英镑估价流拍;盖蒂那版 1991 年以 740 万英镑售出;普拉多版 1554 年、最早最好;伦敦国家美术馆、华盛顿国家美术馆也各有一版。2022 年的成交结果没查到,所以只写估价。
- [一般知识]:《狄安娜与阿克泰翁》《狄安娜与卡利斯托》由伦敦国家美术馆和苏格兰国家美术馆共同拥有(搜索标题能对上,价格没核到,没写);银莲花;莎士比亚长诗 1593;查理五世、腓力二世请提香画像;巴赫是银行家。

## 第二轮核对
说明:本轮 WebFetch 只成功 3 次(Wikipedia《迷失在大浅滩》、Fortune、Wikipedia《坐在维金纳琴前的年轻女子》),之后共享的 WebFetch 和 WebSearch 额度都用尽;en.wikipedia.org 在 curl 中被代理拦截。其余核对靠搜索结果的标题/URL,两条独立结果一致才算确认。核不到的作品专属细节(收藏经过、人名、年份、金额)一律删除或改写。

### 确认(保留)
- 11122 盖茨 1998 年买《迷失在大浅滩》、据报道 3000 万美元、当时美国绘画最高价:https://en.wikipedia.org/wiki/Lost_on_the_Grand_Banks (已打开:"reportedly paid $30 million… at the time a record price for an American painting")+ https://archive.seattletimes.com/archive/19980505/2749005/gates-pays-more-than-30-million-for-painting-by-winslow-homer----price-for-seascape-reportedly-is-record-for-american-art (标题:"more than $30 million")。
- 11122 马歇尔《湾流》藏沃克艺术中心:https://walkerart.org/collections/artworks/gulf-stream (博物馆自己的藏品页 URL)。
- 437394 1961 年帕克-伯内特拍卖、230 万美元、当时任何画作的拍卖最高价:https://fortune.com/2014/02/28/record-setting-art-sales-of-a-half-century/ (已打开)。
- 437394 《旗手》1636、1.75 亿欧元、从罗斯柴尔德家族购得:https://www.theartnewspaper.com/2022/01/19/dutch-government-agrees-to-buy-rembrandt-painting-for-euro175m + https://www.guinnessworldrecords.com/world-records/646014-most-expensive-painting-by-rembrandt-in-private-sale + artnews URL(slug 含 rothschild-family)+ https://en.wikipedia.org/wiki/The_Standard_Bearer_(Rembrandt,_1636)。
- 437394 《荷马》藏莫瑞泰斯:https://www.mauritshuis.nl/en/our-collection/artworks/584-homer (馆方页面 URL)。
- 437397 苏富比伦敦 2020 年 7 月、1450 万英镑 / 1870 万美元、小幅自画像:https://amp.cnn.com/cnn/style/article/rembrandt-self-portrait-intl-scli-gbr + https://www.thejakartapost.com/life/2020/07/29/rare-rembrandt-sells-for-145-million-at-uk-auction + https://www.rte.ie/news/2020/0728/1156042-rembrandt-self-portrait + https://www.dutchnews.nl/2020/07/small-rembrandt-self-portrait-sold-for-e16m-to-private-buyer (标题含 "Small")。
- 437881 维米尔《坐在维金纳琴前的年轻女子》苏富比伦敦 2004 年 7 月、约 3000 万美元、25.1 × 20 cm、曾有真伪争议:https://en.wikipedia.org/wiki/A_Young_Woman_Seated_at_the_Virginals (已打开);1620 万英镑:https://www.theartnewspaper.com/2004/09/01/from-the-archive-|-£162-million-vermeer-led-patchy-sales + https://www.foxnews.com/story/vermeer-painting-sells-for-30m-at-auction 。
- 437869 231 万英镑:https://www.semanticscholar.org/paper/Why-2,310,000-%5Bpounds%5D-for-a-Velazquez:-An-Auction-Yamey/801f6d912aa8f75ab4ba60651c0a450bbc2d8367 ;第一幅拍出百万英镑以上的画:https://spectator.co.uk/article/the-story-of-the-first-painting-to-sell-for-over-a-million-pounds + https://www.countrylife.co.uk/luxury/art-and-antiques/5-sales-made-christies-no-5-first-million-pound-picture-144183 + https://arthistorynews.com/articles/3101_The_first_painting_to_make_a_million_quid 。
- 435844 《看哪,这人》曾以 1500 欧元估价上拍:https://www.aljazeera.com/news/2024/5/27/spain-unveils-lost-caravaggio-that-nearly-sold-for-1500-euros + https://www.theartnewspaper.com/2024/05/06/new-caravaggio-workonce-estimated-at-auction-for-1500to-go-on-show-at-the-prado ;英国买家、数千万欧元:https://www.thelocal.es/20240507/lost-caravaggio-to-go-on-display-in-spain-after-briton-buys-it-for-e36m + https://spanishnewstoday.com/british_man_pays_millions_for_caravaggio_masterpiece_in_spain_1000048711-a.html 。
- 435844 《弹鲁特琴的人》一版藏埃尔米塔日:https://www.theartnewspaper.com/2018/01/01/hermitage-gets-caravaggios-lute-player-back-on-song + https://www.thehistoryofart.org/caravaggio/lute-player/ ;大都会 1990 年出版物:https://www.metmuseum.org/met-publications/a-caravaggio-rediscovered-the-lute-player + https://newcriterion.com/issues/1990/5/add-one-caravaggio 。
- 436838 伦佩茨 2020 年 12 月、430 万欧元、德国拍卖最贵古典大师画:https://www.theartnewspaper.com/2020/12/08/rare-georges-de-la-tour-painting-sells-for-record-euro43mthe-most-expensive-old-master-painting-ever-sold-at-auction-in-germany + https://artlawandmore.com/2020/12/09/rare-georges-de-la-tour-painting-breaks-auction-records-in-germany/ ;拍品是夜景画:https://cdn.antiquestradegazette.com/print-edition/2020/december/2472/news/de-la-tour-nocturne-sets-lempertz-auction-house-record 。
- 435809 同组《牛群归来》藏维也纳:https://khm.at/en/object/326 ;六幅饭厅组画:https://www.bruegel2018.at/en/six-seasons-for-a-dining-room 。
- 436105 委托人特吕代纳·德·拉萨布利埃:精确短语检索 "Trudaine de la Sablière" "Death of Socrates" commissioned 命中 https://en.wikipedia.org/wiki/The_Death_of_Socrates 和 https://utpictura18.univ-amu.fr/en/notice/9276-the-death-of-socrates-david (只见标题,未见正文)。

### 改正
- 11122 price:删去“私下 / 私人交易,不是公开拍卖”(交易方式没核到);“当时被称为美国艺术品的最高价”→“当时美国绘画的最高价”(按 Wikipedia 原话)。
- 437394 comps 标签和 collectors 加上“帕克-伯内特拍卖行”(Fortune)。
- 437869 “当时的拍卖世界纪录 / 打破当时单幅画作的拍卖纪录”→“第一幅拍卖价超过一百万英镑的画”(price.summary、comps、precious、quick 第 2 行)。世界纪录的说法只有一个间接来源,没有确认。
- 436838 price.note:“尺寸和题材都和本画不同”→“据报道是一幅夜景画,题材不同”(尺寸没核到)。

### 删除 / 改写(核不到)
- 11122 siblings:删去“2022 年大都会霍默大展把它们放在一起对话”;people:删去沃尔夫“1887 年”去世。
- 437394 collectors:删去“埃里克森家族”,改为“进入私人收藏”。
- 437397 price:删去“1632 年”“青年时期”(summary、comps 标签、note)。
- 437881 collectors:删去“同年起担任第二任董事会主席”,改为“大都会早期最重要的捐赠人之一”。
- 435809 collectors:删去“归安特卫普市所有、1594 年献给恩斯特大公、进入哈布斯堡收藏”,改为“三幅今天在维也纳艺术史博物馆”。
- 436105 collectors:删去“特吕代纳兄弟在恐怖时期上断头台”“在法国私人手中保存一百多年”。
- 437869 collectors / comps:删去“拉德纳伯爵家族”“画商维尔登斯坦”“11 月”;siblings / people:删去“安特克拉”“1661 年”“手拿写有名字的纸条”(保留“把自己画进了画里”)。
- 435844 price:3600 万欧元的数字只有一个来源(The Local 的标题),改为“据报道数千万欧元,各家数字不一”;删去“2021 年”;collectors:删去“1626 年去世”“1628 年出售”;people:删去明尼蒂的推测。
- 436838 collectors:删去“出自法国的私人收藏”。

### 没能二次核对、仍然保留的内容(额度用尽)
这些都是画家基本生平、名作藏地或教科书里的历史年份,不是本画专属的金额或收藏经过,所以保留,但要说明本轮没有逐条找到出处:霍默的《哈珀周刊》插图 / 随军 / 1883 年普劳茨内克 / 终身未婚;伦勃朗 1656 年破产、亨德丽琪和提图斯开公司;弗里克 1658、肯伍德宫、伦敦国家美术馆 1669 年自画像;奥特曼创办百货公司;大都会五幅维米尔的名称;《倒牛奶的女仆》《戴珍珠项链的女子》的藏地;维米尔的生平;托雷-比尔格;勃鲁盖尔同组其余作品的名称和藏地(《干草收割》在罗布科维茨宫只核到标题级);约根林克收藏多幅勃鲁盖尔;大卫的生平和《荷拉斯兄弟之誓》《布鲁图斯》《拉瓦锡夫妇像》;英诺森十世像藏多利亚·潘菲利;拉图尔的生平和“国王的画家”头衔、《作弊者》两个版本、卡拉瓦乔《算命者》两个版本;提香的赞助人、《狄安娜》两幅由英格兰和苏格兰两家国家美术馆共有;各条 worldThen / familiar 里的中外历史年份(克伦威尔 1653、查理二世 1660、康熙 1661、郑成功 1662、热兰遮城 1662、乌达内塔 1565、美国宪法 1787、丁酉再乱 1597、《牡丹亭》1598、《罗密欧与朱丽叶》1597、莎士比亚长诗 1593、《天工开物》1637、多尔衮 1650 等)。
- howToSee 一字未动(已与改动前的文件比对)。tsc 没有报出 groupC 的错误。
