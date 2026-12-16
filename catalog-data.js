// Demonstration data ONLY. Replace with confirmed product information before launch.
// Fields: id | category | Finnish | Russian | English | package | EUR
const DEMO_ROWS = `condensed|0|Makeutettu kondensoitu maito|Сгущённое молоко|Sweetened condensed milk|380 g|2.99
kefir|0|Kefiiri|Кефир|Kefir|1 l|2.49
curd|0|Rahka|Творог|Curd cheese|250 g|2.89
sourcream|0|Smetana|Сметана|Sour cream|400 g|3.39
cheese|0|Juustoviipaleet|Сыр|Sliced cheese|300 g|4.29
curdbar|0|Suklaakuorrutettu rahkapatukka|Глазированный сырок|Chocolate curd bar|45 g|0.89
doctor|1|Doktorskaja-makkara|Докторская колбаса|Doktorskaya sausage|500 g|5.49
ham|1|Savukinkku|Копчёная ветчина|Smoked ham|300 g|5.99
salami|1|Salami|Салями|Salami|250 g|4.59
frankfurter|1|Nakit|Сосиски|Frankfurters|400 g|4.29
bacon|1|Pekoni|Бекон|Bacon|200 g|3.89
pate|1|Maksapasteija|Печёночный паштет|Liver pâté|200 g|2.59
herring|2|Sillifilee|Филе сельди|Herring fillets|250 g|3.79
sprats|2|Savustetut kilohailit|Шпроты|Smoked sprats|160 g|2.89
mackerel|2|Savumakrilli|Копчёная скумбрия|Smoked mackerel|300 g|5.99
roe|2|Mätitahna|Икорная паста|Roe spread|180 g|3.29
salmon|2|Kylmäsavulohi|Слабосолёный лосось|Cold-smoked salmon|150 g|6.99
crab|2|Surimipuikot|Крабовые палочки|Surimi sticks|200 g|2.79
pelmeni|3|Pelmenit|Пельмени|Pelmeni dumplings|800 g|6.90
vareniki|3|Perunavarenikit|Вареники с картофелем|Potato dumplings|500 g|4.49
blini|3|Täytetyt ohukaiset|Блинчики с начинкой|Filled pancakes|400 g|4.99
cutlets|3|Kanapihvit|Куриные котлеты|Chicken patties|500 g|5.49
berries|3|Pakastemarjat|Замороженные ягоды|Frozen berries|400 g|4.29
cheesecake|3|Rahkaletut|Сырники|Curd pancakes|400 g|4.99
buckwheat|4|Tattarisuurimot|Гречневая крупа|Buckwheat groats|900 g|3.29
rice|4|Riisi|Рис|Rice|1 kg|2.89
pasta|4|Makaroni|Макароны|Pasta|500 g|1.89
semolina|4|Mannasuurimot|Манная крупа|Semolina|500 g|1.99
oats|4|Kaurahiutaleet|Овсяные хлопья|Rolled oats|500 g|1.79
barley|4|Ohrasuurimot|Перловая крупа|Pearl barley|800 g|2.49
honeycake|5|Hunajakakku|Медовик|Honey cake|400 g|5.99
wafer|5|Vohvelit|Вафли|Wafers|200 g|2.29
chocolate|5|Maitosuklaa|Молочный шоколад|Milk chocolate|100 g|1.99
halva|5|Halva|Халва|Halva|250 g|2.79
zephyr|5|Zefir-makeiset|Зефир|Zephyr sweets|300 g|3.49
cookies|5|Keksit|Печенье|Cookies|350 g|2.99
kvass|6|Kvassi|Квас|Kvass|1.5 l|2.49
lemonade|6|Sitruunalimonadi|Лимонад|Lemonade|500 ml|1.69
juice|6|Omenamehu|Яблочный сок|Apple juice|1 l|2.59
tea|6|Musta tee|Чёрный чай|Black tea|100 g|3.49
mineral|6|Kivennäisvesi|Минеральная вода|Mineral water|1.5 l|1.29
berrydrink|6|Marjajuoma|Морс|Berry drink|1 l|2.89
pickles|7|Maustekurkut|Маринованные огурцы|Pickled cucumbers|680 g|3.49
sauerkraut|7|Hapankaali|Квашеная капуста|Sauerkraut|500 g|2.99
adjika|7|Adjika-kastike|Аджика|Adjika sauce|200 g|2.79
mustard|7|Sinappi|Горчица|Mustard|180 g|1.69
jam|7|Marjahillo|Ягодный джем|Berry jam|350 g|3.29
peas|7|Säilykeherneet|Зелёный горошек|Canned peas|400 g|1.59`;
const PRODUCTS = DEMO_ROWS.split('\n').map((line,i)=>{
 const [id,category,fi,ru,en,weight,price]=line.split('|');
 return {id,category:Number(category),name:{FI:fi,RU:ru,EN:en},weight,priceCents:Math.round(Number(price)*100),image:null,ingredients:null,nutrition:null,
 stock:Object.fromEntries(['Kajaani','Iisalmi','Kokkola','Kuopio','Jyväskylä'].map((city,j)=>[city,(i*3+j*5)%11<2?0:3+(i*7+j*3)%17]))};
});
const CATEGORIES=[['Maitotuotteet','Молочные продукты','Dairy'],['Lihatuotteet','Мясо и колбасы','Meat & deli'],['Kala','Рыба','Seafood'],['Pakasteet','Заморозка','Frozen'],['Viljat ja pasta','Крупы и макароны','Grains & pasta'],['Makeiset','Сладости','Sweets'],['Juomat','Напитки','Drinks'],['Säilykkeet ja kastikkeet','Консервы и соусы','Preserves & sauces']];
