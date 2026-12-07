// 国家/地区基础数据：ISO 两位码、国际电话区号、中文名、首都、首都所在时区（IANA）
// 时间一律按首都时区展示，夏令时由浏览器按 IANA 时区自动处理，不手写 UTC 偏移。

export const COUNTRIES = [
  // 亚洲
  { iso: 'CN', dial: '86', name: '中国', capital: '北京', tz: 'Asia/Shanghai' },
  { iso: 'HK', dial: '852', name: '中国香港', capital: '香港', tz: 'Asia/Hong_Kong' },
  { iso: 'MO', dial: '853', name: '中国澳门', capital: '澳门', tz: 'Asia/Macau' },
  { iso: 'TW', dial: '886', name: '中国台湾', capital: '台北', tz: 'Asia/Taipei' },
  { iso: 'JP', dial: '81', name: '日本', capital: '东京', tz: 'Asia/Tokyo' },
  { iso: 'KR', dial: '82', name: '韩国', capital: '首尔', tz: 'Asia/Seoul' },
  { iso: 'KP', dial: '850', name: '朝鲜', capital: '平壤', tz: 'Asia/Pyongyang' },
  { iso: 'MN', dial: '976', name: '蒙古', capital: '乌兰巴托', tz: 'Asia/Ulaanbaatar' },
  { iso: 'SG', dial: '65', name: '新加坡', capital: '新加坡', tz: 'Asia/Singapore' },
  { iso: 'MY', dial: '60', name: '马来西亚', capital: '吉隆坡', tz: 'Asia/Kuala_Lumpur' },
  { iso: 'TH', dial: '66', name: '泰国', capital: '曼谷', tz: 'Asia/Bangkok' },
  { iso: 'VN', dial: '84', name: '越南', capital: '河内', tz: 'Asia/Ho_Chi_Minh' },
  { iso: 'LA', dial: '856', name: '老挝', capital: '万象', tz: 'Asia/Vientiane' },
  { iso: 'KH', dial: '855', name: '柬埔寨', capital: '金边', tz: 'Asia/Phnom_Penh' },
  { iso: 'MM', dial: '95', name: '缅甸', capital: '内比都', tz: 'Asia/Yangon' },
  { iso: 'ID', dial: '62', name: '印度尼西亚', capital: '雅加达', tz: 'Asia/Jakarta' },
  { iso: 'PH', dial: '63', name: '菲律宾', capital: '马尼拉', tz: 'Asia/Manila' },
  { iso: 'BN', dial: '673', name: '文莱', capital: '斯里巴加湾市', tz: 'Asia/Brunei' },
  { iso: 'TL', dial: '670', name: '东帝汶', capital: '帝力', tz: 'Asia/Dili' },
  { iso: 'IN', dial: '91', name: '印度', capital: '新德里', tz: 'Asia/Kolkata' },
  { iso: 'PK', dial: '92', name: '巴基斯坦', capital: '伊斯兰堡', tz: 'Asia/Karachi' },
  { iso: 'BD', dial: '880', name: '孟加拉国', capital: '达卡', tz: 'Asia/Dhaka' },
  { iso: 'LK', dial: '94', name: '斯里兰卡', capital: '科伦坡', tz: 'Asia/Colombo' },
  { iso: 'NP', dial: '977', name: '尼泊尔', capital: '加德满都', tz: 'Asia/Kathmandu' },
  { iso: 'BT', dial: '975', name: '不丹', capital: '廷布', tz: 'Asia/Thimphu' },
  { iso: 'MV', dial: '960', name: '马尔代夫', capital: '马累', tz: 'Indian/Maldives' },
  { iso: 'AF', dial: '93', name: '阿富汗', capital: '喀布尔', tz: 'Asia/Kabul' },
  { iso: 'IR', dial: '98', name: '伊朗', capital: '德黑兰', tz: 'Asia/Tehran' },
  { iso: 'IQ', dial: '964', name: '伊拉克', capital: '巴格达', tz: 'Asia/Baghdad' },
  { iso: 'SA', dial: '966', name: '沙特阿拉伯', capital: '利雅得', tz: 'Asia/Riyadh' },
  { iso: 'AE', dial: '971', name: '阿联酋', capital: '阿布扎比', tz: 'Asia/Dubai' },
  { iso: 'QA', dial: '974', name: '卡塔尔', capital: '多哈', tz: 'Asia/Qatar' },
  { iso: 'KW', dial: '965', name: '科威特', capital: '科威特城', tz: 'Asia/Kuwait' },
  { iso: 'BH', dial: '973', name: '巴林', capital: '麦纳麦', tz: 'Asia/Bahrain' },
  { iso: 'OM', dial: '968', name: '阿曼', capital: '马斯喀特', tz: 'Asia/Muscat' },
  { iso: 'YE', dial: '967', name: '也门', capital: '萨那', tz: 'Asia/Aden' },
  { iso: 'JO', dial: '962', name: '约旦', capital: '安曼', tz: 'Asia/Amman' },
  { iso: 'LB', dial: '961', name: '黎巴嫩', capital: '贝鲁特', tz: 'Asia/Beirut' },
  { iso: 'SY', dial: '963', name: '叙利亚', capital: '大马士革', tz: 'Asia/Damascus' },
  { iso: 'IL', dial: '972', name: '以色列', capital: '耶路撒冷', tz: 'Asia/Jerusalem' },
  { iso: 'PS', dial: '970', name: '巴勒斯坦', capital: '拉姆安拉', tz: 'Asia/Hebron' },
  { iso: 'TR', dial: '90', name: '土耳其', capital: '安卡拉', tz: 'Europe/Istanbul' },
  { iso: 'CY', dial: '357', name: '塞浦路斯', capital: '尼科西亚', tz: 'Asia/Nicosia' },
  { iso: 'GE', dial: '995', name: '格鲁吉亚', capital: '第比利斯', tz: 'Asia/Tbilisi' },
  { iso: 'AM', dial: '374', name: '亚美尼亚', capital: '埃里温', tz: 'Asia/Yerevan' },
  { iso: 'AZ', dial: '994', name: '阿塞拜疆', capital: '巴库', tz: 'Asia/Baku' },
  { iso: 'KZ', dial: '7', name: '哈萨克斯坦', capital: '阿斯塔纳', tz: 'Asia/Almaty' },
  { iso: 'UZ', dial: '998', name: '乌兹别克斯坦', capital: '塔什干', tz: 'Asia/Tashkent' },
  { iso: 'TM', dial: '993', name: '土库曼斯坦', capital: '阿什哈巴德', tz: 'Asia/Ashgabat' },
  { iso: 'KG', dial: '996', name: '吉尔吉斯斯坦', capital: '比什凯克', tz: 'Asia/Bishkek' },
  { iso: 'TJ', dial: '992', name: '塔吉克斯坦', capital: '杜尚别', tz: 'Asia/Dushanbe' },
  { iso: 'RU', dial: '7', name: '俄罗斯', capital: '莫斯科', tz: 'Europe/Moscow' },
  { iso: 'BY', dial: '375', name: '白俄罗斯', capital: '明斯克', tz: 'Europe/Minsk' },
  { iso: 'UA', dial: '380', name: '乌克兰', capital: '基辅', tz: 'Europe/Kyiv' },
  { iso: 'MD', dial: '373', name: '摩尔多瓦', capital: '基希讷乌', tz: 'Europe/Chisinau' },

  // 欧洲
  { iso: 'GB', dial: '44', name: '英国', capital: '伦敦', tz: 'Europe/London' },
  { iso: 'IE', dial: '353', name: '爱尔兰', capital: '都柏林', tz: 'Europe/Dublin' },
  { iso: 'FR', dial: '33', name: '法国', capital: '巴黎', tz: 'Europe/Paris' },
  { iso: 'DE', dial: '49', name: '德国', capital: '柏林', tz: 'Europe/Berlin' },
  { iso: 'IT', dial: '39', name: '意大利', capital: '罗马', tz: 'Europe/Rome' },
  { iso: 'ES', dial: '34', name: '西班牙', capital: '马德里', tz: 'Europe/Madrid' },
  { iso: 'PT', dial: '351', name: '葡萄牙', capital: '里斯本', tz: 'Europe/Lisbon' },
  { iso: 'NL', dial: '31', name: '荷兰', capital: '阿姆斯特丹', tz: 'Europe/Amsterdam' },
  { iso: 'BE', dial: '32', name: '比利时', capital: '布鲁塞尔', tz: 'Europe/Brussels' },
  { iso: 'LU', dial: '352', name: '卢森堡', capital: '卢森堡市', tz: 'Europe/Luxembourg' },
  { iso: 'CH', dial: '41', name: '瑞士', capital: '伯尔尼', tz: 'Europe/Zurich' },
  { iso: 'AT', dial: '43', name: '奥地利', capital: '维也纳', tz: 'Europe/Vienna' },
  { iso: 'DK', dial: '45', name: '丹麦', capital: '哥本哈根', tz: 'Europe/Copenhagen' },
  { iso: 'NO', dial: '47', name: '挪威', capital: '奥斯陆', tz: 'Europe/Oslo' },
  { iso: 'SE', dial: '46', name: '瑞典', capital: '斯德哥尔摩', tz: 'Europe/Stockholm' },
  { iso: 'FI', dial: '358', name: '芬兰', capital: '赫尔辛基', tz: 'Europe/Helsinki' },
  { iso: 'IS', dial: '354', name: '冰岛', capital: '雷克雅未克', tz: 'Atlantic/Reykjavik' },
  { iso: 'PL', dial: '48', name: '波兰', capital: '华沙', tz: 'Europe/Warsaw' },
  { iso: 'CZ', dial: '420', name: '捷克', capital: '布拉格', tz: 'Europe/Prague' },
  { iso: 'SK', dial: '421', name: '斯洛伐克', capital: '布拉迪斯拉发', tz: 'Europe/Bratislava' },
  { iso: 'HU', dial: '36', name: '匈牙利', capital: '布达佩斯', tz: 'Europe/Budapest' },
  { iso: 'RO', dial: '40', name: '罗马尼亚', capital: '布加勒斯特', tz: 'Europe/Bucharest' },
  { iso: 'BG', dial: '359', name: '保加利亚', capital: '索非亚', tz: 'Europe/Sofia' },
  { iso: 'GR', dial: '30', name: '希腊', capital: '雅典', tz: 'Europe/Athens' },
  { iso: 'HR', dial: '385', name: '克罗地亚', capital: '萨格勒布', tz: 'Europe/Zagreb' },
  { iso: 'SI', dial: '386', name: '斯洛文尼亚', capital: '卢布尔雅那', tz: 'Europe/Ljubljana' },
  { iso: 'RS', dial: '381', name: '塞尔维亚', capital: '贝尔格莱德', tz: 'Europe/Belgrade' },
  { iso: 'BA', dial: '387', name: '波黑', capital: '萨拉热窝', tz: 'Europe/Sarajevo' },
  { iso: 'ME', dial: '382', name: '黑山', capital: '波德戈里察', tz: 'Europe/Podgorica' },
  { iso: 'MK', dial: '389', name: '北马其顿', capital: '斯科普里', tz: 'Europe/Skopje' },
  { iso: 'AL', dial: '355', name: '阿尔巴尼亚', capital: '地拉那', tz: 'Europe/Tirane' },
  { iso: 'EE', dial: '372', name: '爱沙尼亚', capital: '塔林', tz: 'Europe/Tallinn' },
  { iso: 'LV', dial: '371', name: '拉脱维亚', capital: '里加', tz: 'Europe/Riga' },
  { iso: 'LT', dial: '370', name: '立陶宛', capital: '维尔纽斯', tz: 'Europe/Vilnius' },
  { iso: 'MT', dial: '356', name: '马耳他', capital: '瓦莱塔', tz: 'Europe/Malta' },
  { iso: 'SM', dial: '378', name: '圣马力诺', capital: '圣马力诺', tz: 'Europe/San_Marino' },
  { iso: 'VA', dial: '379', name: '梵蒂冈', capital: '梵蒂冈城', tz: 'Europe/Vatican' },
  { iso: 'MC', dial: '377', name: '摩纳哥', capital: '摩纳哥', tz: 'Europe/Monaco' },
  { iso: 'AD', dial: '376', name: '安道尔', capital: '安道尔城', tz: 'Europe/Andorra' },
  { iso: 'LI', dial: '423', name: '列支敦士登', capital: '瓦杜兹', tz: 'Europe/Vaduz' },

  // 非洲
  { iso: 'NG', dial: '234', name: '尼日利亚', capital: '阿布贾', tz: 'Africa/Lagos' },
  { iso: 'DZ', dial: '213', name: '阿尔及利亚', capital: '阿尔及尔', tz: 'Africa/Algiers' },
  { iso: 'EG', dial: '20', name: '埃及', capital: '开罗', tz: 'Africa/Cairo' },
  { iso: 'MA', dial: '212', name: '摩洛哥', capital: '拉巴特', tz: 'Africa/Casablanca' },
  { iso: 'TN', dial: '216', name: '突尼斯', capital: '突尼斯市', tz: 'Africa/Tunis' },
  { iso: 'LY', dial: '218', name: '利比亚', capital: '的黎波里', tz: 'Africa/Tripoli' },
  { iso: 'SD', dial: '249', name: '苏丹', capital: '喀土穆', tz: 'Africa/Khartoum' },
  { iso: 'ET', dial: '251', name: '埃塞俄比亚', capital: '亚的斯亚贝巴', tz: 'Africa/Addis_Ababa' },
  { iso: 'KE', dial: '254', name: '肯尼亚', capital: '内罗毕', tz: 'Africa/Nairobi' },
  { iso: 'TZ', dial: '255', name: '坦桑尼亚', capital: '多多马', tz: 'Africa/Dar_es_Salaam' },
  { iso: 'UG', dial: '256', name: '乌干达', capital: '坎帕拉', tz: 'Africa/Kampala' },
  { iso: 'GH', dial: '233', name: '加纳', capital: '阿克拉', tz: 'Africa/Accra' },
  { iso: 'CI', dial: '225', name: '科特迪瓦', capital: '亚穆苏克罗', tz: 'Africa/Abidjan' },
  { iso: 'SN', dial: '221', name: '塞内加尔', capital: '达喀尔', tz: 'Africa/Dakar' },
  { iso: 'ML', dial: '223', name: '马里', capital: '巴马科', tz: 'Africa/Bamako' },
  { iso: 'BF', dial: '226', name: '布基纳法索', capital: '瓦加杜古', tz: 'Africa/Ouagadougou' },
  { iso: 'NE', dial: '227', name: '尼日尔', capital: '尼亚美', tz: 'Africa/Niamey' },
  { iso: 'TD', dial: '235', name: '乍得', capital: '恩贾梅纳', tz: 'Africa/Ndjamena' },
  { iso: 'CM', dial: '237', name: '喀麦隆', capital: '雅温得', tz: 'Africa/Douala' },
  { iso: 'GA', dial: '241', name: '加蓬', capital: '利伯维尔', tz: 'Africa/Libreville' },
  { iso: 'CG', dial: '242', name: '刚果（布）', capital: '布拉柴维尔', tz: 'Africa/Brazzaville' },
  { iso: 'CD', dial: '243', name: '刚果（金）', capital: '金沙萨', tz: 'Africa/Kinshasa' },
  { iso: 'AO', dial: '244', name: '安哥拉', capital: '罗安达', tz: 'Africa/Luanda' },
  { iso: 'ZM', dial: '260', name: '赞比亚', capital: '卢萨卡', tz: 'Africa/Lusaka' },
  { iso: 'ZW', dial: '263', name: '津巴布韦', capital: '哈拉雷', tz: 'Africa/Harare' },
  { iso: 'MZ', dial: '258', name: '莫桑比克', capital: '马普托', tz: 'Africa/Maputo' },
  { iso: 'BW', dial: '267', name: '博茨瓦纳', capital: '哈博罗内', tz: 'Africa/Gaborone' },
  { iso: 'NA', dial: '264', name: '纳米比亚', capital: '温得和克', tz: 'Africa/Windhoek' },
  { iso: 'ZA', dial: '27', name: '南非', capital: '比勒陀利亚', tz: 'Africa/Johannesburg' },
  { iso: 'MG', dial: '261', name: '马达加斯加', capital: '塔那那利佛', tz: 'Indian/Antananarivo' },
  { iso: 'MU', dial: '230', name: '毛里求斯', capital: '路易港', tz: 'Indian/Mauritius' },
  { iso: 'RW', dial: '250', name: '卢旺达', capital: '基加利', tz: 'Africa/Kigali' },
  { iso: 'SO', dial: '252', name: '索马里', capital: '摩加迪沙', tz: 'Africa/Mogadishu' },
  { iso: 'DJ', dial: '253', name: '吉布提', capital: '吉布提市', tz: 'Africa/Djibouti' },
  { iso: 'ER', dial: '291', name: '厄立特里亚', capital: '阿斯马拉', tz: 'Africa/Asmara' },
  { iso: 'LR', dial: '231', name: '利比里亚', capital: '蒙罗维亚', tz: 'Africa/Monrovia' },
  { iso: 'SL', dial: '232', name: '塞拉利昂', capital: '弗里敦', tz: 'Africa/Freetown' },
  { iso: 'GM', dial: '220', name: '冈比亚', capital: '班珠尔', tz: 'Africa/Banjul' },
  { iso: 'GN', dial: '224', name: '几内亚', capital: '科纳克里', tz: 'Africa/Conakry' },
  { iso: 'GW', dial: '245', name: '几内亚比绍', capital: '比绍', tz: 'Africa/Bissau' },
  { iso: 'TG', dial: '228', name: '多哥', capital: '洛美', tz: 'Africa/Lome' },
  { iso: 'BJ', dial: '229', name: '贝宁', capital: '波多诺伏', tz: 'Africa/Porto-Novo' },
  { iso: 'MR', dial: '222', name: '毛里塔尼亚', capital: '努瓦克肖特', tz: 'Africa/Nouakchott' },
  { iso: 'CV', dial: '238', name: '佛得角', capital: '普拉亚', tz: 'Atlantic/Cape_Verde' },
  { iso: 'MW', dial: '265', name: '马拉维', capital: '利隆圭', tz: 'Africa/Blantyre' },
  { iso: 'LS', dial: '266', name: '莱索托', capital: '马塞卢', tz: 'Africa/Maseru' },
  { iso: 'SZ', dial: '268', name: '斯威士兰', capital: '姆巴巴内', tz: 'Africa/Mbabane' },
  { iso: 'BI', dial: '257', name: '布隆迪', capital: '基特加', tz: 'Africa/Bujumbura' },
  { iso: 'KM', dial: '269', name: '科摩罗', capital: '莫罗尼', tz: 'Indian/Comoro' },
  { iso: 'SC', dial: '248', name: '塞舌尔', capital: '维多利亚', tz: 'Indian/Mahe' },
  { iso: 'ST', dial: '239', name: '圣多美和普林西比', capital: '圣多美', tz: 'Africa/Sao_Tome' },
  { iso: 'SS', dial: '211', name: '南苏丹', capital: '朱巴', tz: 'Africa/Juba' },
  { iso: 'CF', dial: '236', name: '中非', capital: '班吉', tz: 'Africa/Bangui' },
  { iso: 'GQ', dial: '240', name: '赤道几内亚', capital: '马拉博', tz: 'Africa/Malabo' },

  // 美洲
  { iso: 'US', dial: '1', name: '美国', capital: '华盛顿', tz: 'America/New_York' },
  { iso: 'CA', dial: '1', name: '加拿大', capital: '渥太华', tz: 'America/Toronto' },
  { iso: 'MX', dial: '52', name: '墨西哥', capital: '墨西哥城', tz: 'America/Mexico_City' },
  { iso: 'BR', dial: '55', name: '巴西', capital: '巴西利亚', tz: 'America/Sao_Paulo' },
  { iso: 'AR', dial: '54', name: '阿根廷', capital: '布宜诺斯艾利斯', tz: 'America/Argentina/Buenos_Aires' },
  { iso: 'CL', dial: '56', name: '智利', capital: '圣地亚哥', tz: 'America/Santiago' },
  { iso: 'PE', dial: '51', name: '秘鲁', capital: '利马', tz: 'America/Lima' },
  { iso: 'CO', dial: '57', name: '哥伦比亚', capital: '波哥大', tz: 'America/Bogota' },
  { iso: 'VE', dial: '58', name: '委内瑞拉', capital: '加拉加斯', tz: 'America/Caracas' },
  { iso: 'EC', dial: '593', name: '厄瓜多尔', capital: '基多', tz: 'America/Guayaquil' },
  { iso: 'BO', dial: '591', name: '玻利维亚', capital: '拉巴斯', tz: 'America/La_Paz' },
  { iso: 'PY', dial: '595', name: '巴拉圭', capital: '亚松森', tz: 'America/Asuncion' },
  { iso: 'UY', dial: '598', name: '乌拉圭', capital: '蒙得维的亚', tz: 'America/Montevideo' },
  { iso: 'GY', dial: '592', name: '圭亚那', capital: '乔治敦', tz: 'America/Guyana' },
  { iso: 'SR', dial: '597', name: '苏里南', capital: '帕拉马里博', tz: 'America/Paramaribo' },
  { iso: 'CR', dial: '506', name: '哥斯达黎加', capital: '圣何塞', tz: 'America/Costa_Rica' },
  { iso: 'PA', dial: '507', name: '巴拿马', capital: '巴拿马城', tz: 'America/Panama' },
  { iso: 'NI', dial: '505', name: '尼加拉瓜', capital: '马那瓜', tz: 'America/Managua' },
  { iso: 'HN', dial: '504', name: '洪都拉斯', capital: '特古西加尔巴', tz: 'America/Tegucigalpa' },
  { iso: 'SV', dial: '503', name: '萨尔瓦多', capital: '圣萨尔瓦多', tz: 'America/El_Salvador' },
  { iso: 'GT', dial: '502', name: '危地马拉', capital: '危地马拉城', tz: 'America/Guatemala' },
  { iso: 'BZ', dial: '501', name: '伯利兹', capital: '贝尔莫潘', tz: 'America/Belize' },
  { iso: 'CU', dial: '53', name: '古巴', capital: '哈瓦那', tz: 'America/Havana' },
  { iso: 'DO', dial: '1809', name: '多米尼加', capital: '圣多明各', tz: 'America/Santo_Domingo' },
  { iso: 'HT', dial: '509', name: '海地', capital: '太子港', tz: 'America/Port-au-Prince' },
  { iso: 'JM', dial: '1876', name: '牙买加', capital: '金斯敦', tz: 'America/Jamaica' },
  { iso: 'TT', dial: '1868', name: '特立尼达和多巴哥', capital: '西班牙港', tz: 'America/Port_of_Spain' },
  { iso: 'BS', dial: '1242', name: '巴哈马', capital: '拿骚', tz: 'America/Nassau' },
  { iso: 'BB', dial: '1246', name: '巴巴多斯', capital: '布里奇敦', tz: 'America/Barbados' },
  { iso: 'PR', dial: '1787', name: '波多黎各', capital: '圣胡安', tz: 'America/Puerto_Rico' },
  { iso: 'AG', dial: '1268', name: '安提瓜和巴布达', capital: '圣约翰', tz: 'America/Antigua' },
  { iso: 'DM', dial: '1767', name: '多米尼克', capital: '罗索', tz: 'America/Dominica' },
  { iso: 'GD', dial: '1473', name: '格林纳达', capital: '圣乔治', tz: 'America/Grenada' },
  { iso: 'KN', dial: '1869', name: '圣基茨和尼维斯', capital: '巴斯特尔', tz: 'America/St_Kitts' },
  { iso: 'LC', dial: '1758', name: '圣卢西亚', capital: '卡斯特里', tz: 'America/St_Lucia' },
  { iso: 'VC', dial: '1784', name: '圣文森特和格林纳丁斯', capital: '金斯敦', tz: 'America/St_Vincent' },

  // 大洋洲
  { iso: 'AU', dial: '61', name: '澳大利亚', capital: '堪培拉', tz: 'Australia/Sydney' },
  { iso: 'NZ', dial: '64', name: '新西兰', capital: '惠灵顿', tz: 'Pacific/Auckland' },
  { iso: 'FJ', dial: '679', name: '斐济', capital: '苏瓦', tz: 'Pacific/Fiji' },
  { iso: 'PG', dial: '675', name: '巴布亚新几内亚', capital: '莫尔兹比港', tz: 'Pacific/Port_Moresby' },
  { iso: 'WS', dial: '685', name: '萨摩亚', capital: '阿皮亚', tz: 'Pacific/Apia' },
  { iso: 'TO', dial: '676', name: '汤加', capital: '努库阿洛法', tz: 'Pacific/Tongatapu' },
  { iso: 'VU', dial: '678', name: '瓦努阿图', capital: '维拉港', tz: 'Pacific/Efate' },
  { iso: 'SB', dial: '677', name: '所罗门群岛', capital: '霍尼亚拉', tz: 'Pacific/Guadalcanal' },
  { iso: 'NC', dial: '687', name: '新喀里多尼亚', capital: '努美阿', tz: 'Pacific/Noumea' },
  { iso: 'PF', dial: '689', name: '法属波利尼西亚', capital: '帕皮提', tz: 'Pacific/Tahiti' },
  { iso: 'GU', dial: '1671', name: '关岛', capital: '阿加尼亚', tz: 'Pacific/Guam' },
]

// 首次访问的默认展示（沿用原来首页的 8 个，按首都时区显示）
export const DEFAULT_CODES = ['CN', 'BD', 'NG', 'AE', 'TH', 'PE', 'NL', 'DZ']

const BY_ISO = new Map(COUNTRIES.map((country) => [country.iso, country]))

export function getCountry(iso) {
  return BY_ISO.get(iso)
}

// 别名：英文国名、常见中文简称、汉语拼音全拼与首字母，用于模糊匹配
// 每行格式「ISO 别名 别名 …」，空格分隔
const ALIAS_TEXT = `
CN 中国 china zhongguo zg
HK 香港 hongkong hk xianggang
MO 澳门 macau macao mo aomen
TW 台湾 taiwan tw taibei
JP 日本 japan jp riben rb
KR 韩国 南韩 korea southkorea kr hanguo hg
KP 朝鲜 northkorea dprk kp chaoxian cx
MN 蒙古 mongolia mn menggu mg
SG 新加坡 singapore sg xinjiapo xjp
MY 马来西亚 马来 malaysia my malaixiya mlxy
TH 泰国 thailand th taiguo tg
VN 越南 vietnam vn yuenan yn
LA 老挝 laos la laowo lw
KH 柬埔寨 cambodia kh jianpuzhai jpz
MM 缅甸 myanmar burma mm miandian md
ID 印度尼西亚 印尼 indonesia id yinni ydnxy
PH 菲律宾 philippines ph feilvbin flb
BN 文莱 brunei bn wenlai wl
TL 东帝汶 timorleste easttimor tl dongdiwen ddw
IN 印度 india in yindu yd
PK 巴基斯坦 pakistan pk bajisitan bjst
BD 孟加拉国 孟加拉 bangladesh bd mengjiala mjl
LK 斯里兰卡 srilanka lk sililanka sllk
NP 尼泊尔 nepal np niboer nbe
BT 不丹 bhutan bt budan bd
MV 马尔代夫 maldives mv maerdaifu medf
AF 阿富汗 afghanistan af afuhan afh
IR 伊朗 iran ir yilang yl
IQ 伊拉克 iraq iq yilake ylk
SA 沙特阿拉伯 沙特 saudi saudiarabia sa shate st
AE 阿联酋 阿拉伯联合酋长国 迪拜 uae emirates ae alianqiu alq dubai dibai
QA 卡塔尔 qatar qa kataer kte
KW 科威特 kuwait kw keweite kwt
BH 巴林 bahrain bh balin bl
OM 阿曼 oman om aman am
YE 也门 yemen ye yemen ym
JO 约旦 jordan jo yuedan yd
LB 黎巴嫩 lebanon lb libanen lbn
SY 叙利亚 syria sy xuliya xly
IL 以色列 israel il yiselie ysl
PS 巴勒斯坦 palestine ps balesitan blst
TR 土耳其 turkey turkiye tr tuerqi teq
CY 塞浦路斯 cyprus cy saipulusi spls
GE 格鲁吉亚 georgia ge gelujiya gljy
AM 亚美尼亚 armenia am yameiniya ymny
AZ 阿塞拜疆 azerbaijan az asaibaijiang asbj
KZ 哈萨克斯坦 哈萨克 kazakhstan kz hasakesitan hskst
UZ 乌兹别克斯坦 乌兹别克 uzbekistan uz wuzibieke wzbk
TM 土库曼斯坦 土库曼 turkmenistan tm tukuman tkm
KG 吉尔吉斯斯坦 吉尔吉斯 kyrgyzstan kg jierjisi jej
TJ 塔吉克斯坦 塔吉克 tajikistan tj tajike tjk
RU 俄罗斯 俄国 russia ru eluosi els
BY 白俄罗斯 belarus by baieluosi bels
UA 乌克兰 ukraine ua wukelan wkl
MD 摩尔多瓦 moldova md moerduowa medw
GB 英国 大不列颠 uk britain greatbritain england gb yingguo yg
IE 爱尔兰 ireland ie aierlan ael
FR 法国 france fr faguo fg
DE 德国 germany de deutschland deguo dg
IT 意大利 italy it yidali ydl
ES 西班牙 spain es xibanya xby
PT 葡萄牙 portugal pt putaoya pty
NL 荷兰 netherlands holland nl helan hl
BE 比利时 belgium be bilishi bls
LU 卢森堡 luxembourg lu lusenbao lsb
CH 瑞士 switzerland ch ruishi rs
AT 奥地利 austria at aodili adl
DK 丹麦 denmark dk danmai dm
NO 挪威 norway no nuowei nw
SE 瑞典 sweden se ruidian rd
FI 芬兰 finland fi fenlan fl
IS 冰岛 iceland is bingdao bd
PL 波兰 poland pl bolan bl
CZ 捷克 czech czechia cz jieke jk
SK 斯洛伐克 slovakia sk siluofake slfk
HU 匈牙利 hungary hu xiongyali xyl
RO 罗马尼亚 romania ro luomaniya lmny
BG 保加利亚 bulgaria bg baojialiya bjly
GR 希腊 greece gr xila xl
HR 克罗地亚 croatia hr keluodiya kldy
SI 斯洛文尼亚 slovenia si siluowenniya slwny
RS 塞尔维亚 serbia rs saierweiya sewy
BA 波黑 波斯尼亚 bosnia ba bohei bh
ME 黑山 montenegro me heishan hs
MK 北马其顿 马其顿 macedonia mk beiemaqidun mqd
AL 阿尔巴尼亚 albania al aerbaniya aebny
EE 爱沙尼亚 estonia ee aishaniya asny
LV 拉脱维亚 latvia lv latuoweiya ltwy
LT 立陶宛 lithuania lt litaowan ltw
MT 马耳他 malta mt maerta met
SM 圣马力诺 sanmarino sm shengmalinuo smln
VA 梵蒂冈 vatican va fandigang fdg
MC 摩纳哥 monaco mc monage mng
AD 安道尔 andorra ad andaoer ade
LI 列支敦士登 liechtenstein li liezhidun lzdsd
NG 尼日利亚 nigeria ng niriliya nrly
DZ 阿尔及利亚 algeria dz aerjiliya aejly
EG 埃及 egypt eg aiji aj
MA 摩洛哥 morocco ma moluoge mlg
TN 突尼斯 tunisia tn tunisi tns
LY 利比亚 libya ly libiya lby
SD 苏丹 sudan sd sudan sdan
ET 埃塞俄比亚 埃塞 ethiopia et aisaiebiya aseby
KE 肯尼亚 kenya ke kenniya kny
TZ 坦桑尼亚 tanzania tz tansangniya tsny
UG 乌干达 uganda ug wuganda wgd
GH 加纳 ghana gh jiana jn
CI 科特迪瓦 ivorycoast cotedivoire ci ketediwa ktdw
SN 塞内加尔 senegal sn sainajiaer snje
ML 马里 mali ml mali
BF 布基纳法索 burkinafaso bf bujinafasuo bjnfs
NE 尼日尔 niger ne nirier nre
TD 乍得 chad td zhade zd
CM 喀麦隆 cameroon cm kamailong kml
GA 加蓬 gabon ga jiapeng jp
CG 刚果布 刚果 congo cg gangguo gg
CD 刚果金 民主刚果 congokinshasa drcongo cd gangguojin ggj
AO 安哥拉 angola ao angela agl
ZM 赞比亚 zambia zm zanbiya zby
ZW 津巴布韦 zimbabwe zw jinbabuwei jbbw
MZ 莫桑比克 mozambique mz mosangbike msbk
BW 博茨瓦纳 botswana bw bocawana bcwn
NA 纳米比亚 namibia na namibiya nmby
ZA 南非 southafrica za nanfei nf
MG 马达加斯加 madagascar mg madajiasijia mdjsj
MU 毛里求斯 mauritius mu maoliqiusi mlqs
RW 卢旺达 rwanda rw luwangda lwd
SO 索马里 somalia so suomali sml
DJ 吉布提 djibouti dj jibuti jbt
ER 厄立特里亚 eritrea er eliteliya eltly
LR 利比里亚 liberia lr libiliya lbly
SL 塞拉利昂 sierraleone sl sailaliang slla
GM 冈比亚 gambia gm gangbiya gby
GN 几内亚 guinea gn jineiya jny
GW 几内亚比绍 guineabissau gw jineiyabishao jnybs
TG 多哥 togo tg duoge dg
BJ 贝宁 benin bj beining bn
MR 毛里塔尼亚 mauritania mr maolitaniya mltny
CV 佛得角 capeverde cv fudejiao fdj
MW 马拉维 malawi mw malawei mlw
LS 莱索托 lesotho ls laisuotuo lst
SZ 斯威士兰 eswatini swaziland sz siweishilan swsl
BI 布隆迪 burundi bi bulundi bld
KM 科摩罗 comoros km kemoluo kml
SC 塞舌尔 seychelles sc saisheer sse
ST 圣多美和普林西比 圣多美 saotome st shengduomei sdm
SS 南苏丹 southsudan ss nansudan nsd
CF 中非 centralafricanrepublic cf zhongfei zf
GQ 赤道几内亚 equatorialguinea gq chidaojineiya cdjny
US 美国 美利坚 usa us unitedstates america meiguo mg
CA 加拿大 canada ca jianada jnd
MX 墨西哥 mexico mx moxige mxg
BR 巴西 brazil br baxi bx
AR 阿根廷 argentina ar agenting agt
CL 智利 chile cl zhili zl
PE 秘鲁 peru pe milu ml
CO 哥伦比亚 colombia co gelunbiya glby
VE 委内瑞拉 venezuela ve weineiruila wnrl
EC 厄瓜多尔 ecuador ec eguaduoer egde
BO 玻利维亚 bolivia bo boliweiya blwy
PY 巴拉圭 paraguay py balagui blg
UY 乌拉圭 uruguay uy wulagui wlg
GY 圭亚那 guyana gy guiyana gyn
SR 苏里南 suriname sr sulinan sln
CR 哥斯达黎加 costarica cr gesidalijia gsdlj
PA 巴拿马 panama pa banama bnm
NI 尼加拉瓜 nicaragua ni nijialagua njlg
HN 洪都拉斯 honduras hn hongdulasi hdls
SV 萨尔瓦多 elsalvador sv saerwaduo sed
GT 危地马拉 guatemala gt weidimala wdml
BZ 伯利兹 belize bz bolizi blz
CU 古巴 cuba cu guba gb
DO 多米尼加 dominicanrepublic do duominijia dmnj
HT 海地 haiti ht haidi hd
JM 牙买加 jamaica jm yamaijia ymj
TT 特立尼达和多巴哥 特立尼达 trinidad tt telinida tlnd
BS 巴哈马 bahamas bs bahama bhm
BB 巴巴多斯 barbados bb babaduosi bbds
PR 波多黎各 puertorico pr boduolige bdlg
AG 安提瓜和巴布达 安提瓜 antigua ag antigua atg
DM 多米尼克 dominica dm duominike dmnk
GD 格林纳达 grenada gd gelinnada glnd
KN 圣基茨和尼维斯 圣基茨 stkitts kn shengjici sjc
LC 圣卢西亚 stlucia lc shengluxiya slxy
VC 圣文森特和格林纳丁斯 圣文森特 stvincent vc shengwensente swst
AU 澳大利亚 澳洲 australia au aodaliya adly
NZ 新西兰 newzealand nz xinxilan xxl
FJ 斐济 fiji fj feiji fj
PG 巴布亚新几内亚 巴布亚 papuanewguinea pg babuya bby
WS 萨摩亚 samoa ws samoya smy
TO 汤加 tonga to tangjia tj
VU 瓦努阿图 vanuatu vu wanuatu wat
SB 所罗门群岛 所罗门 solomonislands sb suoluomen slm
NC 新喀里多尼亚 newcaledonia nc xinkaliduoniya xkldny
PF 法属波利尼西亚 frenchpolynesia pf fashu fs
GU 关岛 guam gu guandao gd
`

const ALIASES = new Map()
for (const line of ALIAS_TEXT.trim().split('\n')) {
  const [iso, ...words] = line.trim().split(/\s+/)
  ALIASES.set(iso, words.map((word) => word.toLowerCase()))
}

// 判断 query 的字符是否按顺序出现在 target 里，用来支持「尼日」命中「尼日利亚」这类缺字输入
function isSubsequence(query, target) {
  let index = 0
  for (const char of target) {
    if (char === query[index]) index += 1
    if (index === query.length) return true
  }
  return query.length === 0
}

// 给一个国家打匹配分，分数越高越靠前；0 表示不匹配
function scoreCountry(country, query) {
  const names = [country.name.toLowerCase(), country.capital.toLowerCase()]
  const aliases = ALIASES.get(country.iso) || []
  let best = 0
  const raise = (score) => {
    if (score > best) best = score
  }

  if (country.iso.toLowerCase() === query || names.includes(query)) raise(100)
  if (aliases.includes(query)) raise(96)

  for (const name of names) {
    if (name.startsWith(query)) raise(88)
    else if (name.includes(query)) raise(74)
    else if (query.length >= 2 && isSubsequence(query, name)) raise(query.length >= 3 ? 52 : 44)
  }

  if (query.length >= 2) {
    for (const alias of aliases) {
      if (alias === query) raise(96)
      else if (alias.startsWith(query)) raise(80)
      else if (query.length >= 3 && alias.includes(query)) raise(64)
    }
  }

  return best
}

/**
 * 输入可以是国际区号（86 / +86 / 0086 / 234 803 123 4567）、国家名、首都名、ISO 码、拼音或英文名。
 * 支持缺字、简称、拼音首字母等模糊输入，返回按相关度排序的候选列表，空数组表示没找到。
 */
export function findCountries(query) {
  const text = query.trim()
  if (!text) return []

  let digits = text.replace(/\D/g, '')
  const isNumeric = digits.length > 0 && !/[^\d+\s\-()]/.test(text)

  if (isNumeric) {
    // 国际长途前缀 00 可以直接省掉，0086 等同于 86
    digits = digits.replace(/^00+/, '')

    // 完整区号完全匹配，例如 86、880、1809
    const exact = COUNTRIES.filter((country) => country.dial === digits)
    if (exact.length) return exact

    // 输入里带完整号码，例如 8613800138000：只取能匹配上的最长区号
    const prefixed = COUNTRIES.filter((country) => digits.startsWith(country.dial))
    if (prefixed.length) {
      const longest = Math.max(...prefixed.map((country) => country.dial.length))
      return prefixed.filter((country) => country.dial.length === longest).slice(0, 6)
    }

    // 只输入了一半，例如 8、88：短区号优先，给提示用
    return COUNTRIES.filter((country) => country.dial.startsWith(digits))
      .sort((a, b) => a.dial.length - b.dial.length || Number(a.dial) - Number(b.dial))
      .slice(0, 8)
  }

  const keyword = text.toLowerCase().replace(/[\s\-_()（）.,，、·]/g, '')
  if (!keyword) return []

  return COUNTRIES.map((country) => ({ country, score: scoreCountry(country, keyword) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((item) => item.country)
}
