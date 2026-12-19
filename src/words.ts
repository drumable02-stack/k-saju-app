export const languages = ["ko", "en", "es", "pt", "fr", "de", "ru", "ja", "zh"];
export const names = [
  "한국어",
  "English",
  "Español",
  "Português",
  "Français",
  "Deutsch",
  "Русский",
  "日本語",
  "中文",
];
const rows = [
  "오늘|내 사주|궁합|설정|이름|생년월일|시간 모름 · 정오 기준|양력|음력|윤달|여성|남성|출생 지역|저장|프로필 추가|삭제|원국 한자 보기|매일 알림|언어|기기 언어|전통 해석을 자기 이해와 오락용으로 즐겨 주세요.|개인정보처리방침|재물운|연애·인연운|직업·적성운|올해와 10년 흐름|광고 한 편 보고 열기|상대방|공유|사진 저장|정사각형|세로형|입력값을 확인하세요|지금은 사용할 수 없어요|저장했어요|추천일|나무|불|흙|금속|물|년|월|일|시|경도|시간대|출생 시간|세|다른 상대|취소",
  "Today|My chart|Match|Settings|Name|Birth date|Unknown time · noon estimate|Solar|Lunar|Leap month|Female|Male|Birthplace|Save|Add profile|Delete|Show Chinese characters|Daily reminder|Language|Device language|Traditional readings for reflection and entertainment.|Privacy policy|Money|Love & connections|Career & skills|Year & decade cycles|Watch one ad to unlock|Partner|Share|Save image|Square|Portrait|Check the details|Unavailable right now|Saved|Favorable days|Wood|Fire|Earth|Metal|Water|Year|Month|Day|Hour|Longitude|Time zone|Birth time|years old|New partner|Cancel",
  "Hoy|Mi carta|Afinidad|Ajustes|Nombre|Fecha de nacimiento|No sé la hora · se usará el mediodía|Solar|Lunar|Mes intercalar|Mujer|Hombre|Lugar de nacimiento|Guardar|Añadir perfil|Eliminar|Mostrar caracteres chinos|Recordatorio diario|Idioma|Idioma del dispositivo|Lecturas tradicionales para conocerte mejor y divertirte.|Política de privacidad|Dinero|Amor y vínculos|Vocación y talentos|Este año y ciclos de diez años|Ver un anuncio para desbloquear|Otra persona|Compartir|Guardar imagen|Cuadrado|Vertical|Revisa los datos|No disponible por ahora|Guardado|Días favorables|Madera|Fuego|Tierra|Metal|Agua|Año|Mes|Día|Hora|Longitud|Zona horaria|Hora de nacimiento|años|Cambiar de persona|Cancelar",
  "Hoje|Meu mapa|Afinidade|Ajustes|Nome|Nascimento|Hora desconhecida · meio-dia|Solar|Lunar|Mês intercalar|Mulher|Homem|Local de nascimento|Salvar|Adicionar perfil|Excluir|Mostrar caracteres chineses|Lembrete diário|Idioma|Idioma do aparelho|Leitura tradicional para autoconhecimento e diversão.|Privacidade|Dinheiro|Amor e vínculos|Carreira e talentos|Ano e ciclos de dez anos|Ver um anúncio para liberar|Outra pessoa|Compartilhar|Salvar imagem|Quadrado|Vertical|Confira os dados|Indisponível agora|Salvo|Dias favoráveis|Madeira|Fogo|Terra|Metal|Água|Ano|Mês|Dia|Hora|Longitude|Fuso horário|Hora de nascimento|anos|Outra pessoa|Cancelar",
  "Aujourd’hui|Mon profil|Affinités|Réglages|Nom|Naissance|Heure inconnue · midi estimé|Solaire|Lunaire|Mois intercalaire|Femme|Homme|Lieu de naissance|Enregistrer|Ajouter un profil|Supprimer|Afficher les caractères chinois|Rappel quotidien|Langue|Langue du téléphone|Lecture traditionnelle pour se découvrir et se divertir.|Confidentialité|Argent|Amour et liens|Métier et talents|Année et cycles de dix ans|Voir une pub pour débloquer|Partenaire|Partager|Enregistrer l’image|Carré|Portrait|Vérifiez les données|Indisponible|Enregistré|Jours favorables|Bois|Feu|Terre|Métal|Eau|An|Mois|Jour|Heure|Longitude|Fuseau horaire|Heure de naissance|ans|Changer de partenaire|Annuler",
  "Heute|Mein Profil|Partner|Optionen|Name|Geburtsdatum|Zeit unbekannt · mittags geschätzt|Solar|Lunar|Schaltmonat|Frau|Mann|Geburtsort|Speichern|Profil hinzufügen|Löschen|Chinesische Zeichen zeigen|Tägliche Erinnerung|Sprache|Gerätesprache|Traditionelle Deutung zur Reflexion und Unterhaltung.|Datenschutz|Geld|Liebe und Kontakte|Beruf und Talente|Jahr und Jahrzehnte|Mit einem Werbespot öffnen|Partner|Teilen|Bild speichern|Quadrat|Hochformat|Eingaben prüfen|Derzeit nicht verfügbar|Gespeichert|Günstige Tage|Holz|Feuer|Erde|Metall|Wasser|Jahr|Monat|Tag|Stunde|Längengrad|Zeitzone|Geburtszeit|Jahre|Andere Person|Abbrechen",
  "Сегодня|Карта|Пара|Настройки|Имя|Дата рождения|Время неизвестно · расчёт на полдень|Солнечный|Лунный|Вставной месяц|Женщина|Мужчина|Место рождения|Сохранить|Добавить профиль|Удалить|Показать иероглифы|Напоминание каждый день|Язык|Язык устройства|Традиционное толкование для самопознания и развлечения.|Конфиденциальность|Деньги|Любовь и связи|Карьера и таланты|Год и десятилетия|Открыть за просмотр рекламы|Партнёр|Поделиться|Сохранить фото|Квадрат|Портрет|Проверьте данные|Пока недоступно|Сохранено|Удачные дни|Дерево|Огонь|Земля|Металл|Вода|Год|Месяц|День|Час|Долгота|Часовой пояс|Время рождения|лет|Другой партнёр|Отмена",
  "今日|命式|相性|設定|名前|生年月日|時刻不明・正午で計算|新暦|旧暦|閏月|女性|男性|出生地|保存|プロフィール追加|削除|命式を漢字で表示|毎日の通知|言語|端末の言語|伝統的な解釈を自己理解と娯楽にお役立てください。|プライバシー|金運|恋愛と縁|仕事と適性|今年と10年の流れ|広告を1本見て開く|相手|共有|画像保存|正方形|縦長|入力を確認してください|現在利用できません|保存しました|吉日|木|火|土|金|水|年|月|日|時|経度|時間帯|出生時刻|歳|別の相手|取消",
  "今天|我的命盘|合拍度|设置|名字|出生日期|时间未知 · 按正午估算|公历|农历|闰月|女|男|出生地|保存|添加档案|删除|显示汉字命盘|每日提醒|语言|系统语言|传统解读仅供自我探索和娱乐。|隐私政策|财运|爱情与人缘|职业与天赋|今年与十年走势|观看一条广告解锁|对方|分享|保存图片|方形|竖版|请检查输入|暂不可用|已保存|吉日|木|火|土|金|水|年|月|日|时|经度|时区|出生时间|岁|更换对象|取消",
];
export const readings = [
  "큰 소나무 · 한번 꽂히면 끝까지 가요|담쟁이 · 막힌 길도 유연하게 돌아가요|햇살 · 모임에 활기를 불어넣어요|촛불 · 작은 표정 변화도 알아채요|산 · 위기에도 중심을 잡아요|들판 · 주변 사람의 성장을 도와요|강철 · 결정을 미루지 않아요|보석 · 작은 차이를 살려요|바다 · 멀리 내다봐요|이슬 · 조용히 마음을 읽어요|미뤄 둔 계획을 한 줄로 써 보세요.|먼저 안부를 건네 보세요.|익숙한 일을 천천히 마무리하세요.|할 일 하나를 덜어 보세요.|조용히 들으며 새 단서를 찾아보세요.",
  "Pine · You follow through|Ivy · You find another way|Sun · You light up a room|Candle · You notice subtle moods|Mountain · You stay grounded|Field · You help others grow|Steel · You decide quickly|Gem · You refine details|Ocean · You see far ahead|Dew · You listen closely|Write down one goal.|Reach out to a friend.|Finish something familiar.|Drop one task from your list.|Listen for a new clue.",
  "Pino · Llegas hasta el final|Hiedra · Siempre encuentras otro camino|Sol · Contagias entusiasmo|Vela · Percibes los cambios de ánimo|Montaña · Mantienes la calma|Campo · Ayudas a crecer a los demás|Acero · Decides con firmeza|Joya · Cuidas cada detalle|Mar · Ves más allá del momento|Rocío · Sabes escuchar|Pon por escrito una meta pendiente.|Escríbele a alguien que echas de menos.|Termina con calma algo que ya conoces.|Quita una tarea de tu lista.|Escucha con atención para descubrir una pista.",
  "Pinheiro · Você persiste|Hera · Você se adapta|Sol · Você anima o grupo|Vela · Você nota emoções|Montanha · Você mantém a calma|Campo · Você apoia os outros|Aço · Você decide rápido|Joia · Você cuida dos detalhes|Mar · Você olha longe|Orvalho · Você sabe ouvir|Escreva uma meta.|Procure um amigo.|Termine uma tarefa familiar.|Corte uma tarefa.|Ouça com atenção.",
  "Pin · Vous persévérez|Lierre · Vous vous adaptez|Soleil · Vous animez le groupe|Bougie · Vous sentez les émotions|Montagne · Vous gardez le calme|Champ · Vous aidez à grandir|Acier · Vous tranchez vite|Gemme · Vous soignez les détails|Mer · Vous voyez loin|Rosée · Vous écoutez bien|Notez un objectif.|Appelez un proche.|Terminez une tâche familière.|Allégez votre liste.|Écoutez attentivement.",
  "Kiefer · Du bleibst dran|Efeu · Du findest Umwege|Sonne · Du bringst Schwung|Kerze · Du spürst Stimmungen|Berg · Du bleibst ruhig|Feld · Du förderst andere|Stahl · Du entscheidest schnell|Juwel · Du siehst Details|Meer · Du denkst voraus|Tau · Du hörst gut zu|Schreib ein Ziel auf.|Ruf jemanden an.|Schließe Vertrautes ab.|Streiche eine Aufgabe.|Hör aufmerksam zu.",
  "Сосна · Вы упорны|Плющ · Вы гибки|Солнце · Вы заряжаете энергией|Свеча · Вы чутки|Гора · Вы спокойны|Поле · Вы помогаете расти|Сталь · Вы решительны|Алмаз · Вы видите детали|Море · Вы смотрите вперёд|Роса · Вы умеете слушать|Запишите цель.|Позвоните другу.|Завершите знакомое дело.|Уберите одну задачу.|Слушайте внимательно.",
  "松・最後までやり抜く|ツタ・しなやかに進む|太陽・場を明るくする|ろうそく・気持ちに敏感|山・冷静で頼れる|畑・成長を支える|鋼・決断が早い|宝石・細部にこだわる|海・先を見通す|しずく・聞き上手|目標を書こう。|友人に連絡を。|慣れた作業を仕上げよう。|予定を一つ減らそう。|耳を傾けよう。",
  "青松 · 坚持到底|常春藤 · 灵活变通|太阳 · 带动气氛|烛光 · 体察情绪|高山 · 沉稳可靠|田野 · 帮助他人成长|钢铁 · 当机立断|宝石 · 注重细节|大海 · 目光长远|露珠 · 善于倾听|写下一个目标。|联系一位朋友。|完成熟悉的工作。|减少一项任务。|仔细倾听。",
].map((r) => r.split("|"));
export const appName = (lang: string) =>
  lang === "ko" ? "케이사주" : "K-Saju";

export function detectLanguage(tags: readonly string[]) {
  for (const tag of tags) {
    const code = tag.toLowerCase().split(/[-_]/)[0];
    if (languages.includes(code)) return code;
  }
  return "en";
}
const controls = [
  "수정|성별을 선택해 주세요|고급 설정 · 출생 지역|나|어울리는 인연|확인|닫기|성별|인연 사진",
  "Edit|Choose a gender|Advanced · Birthplace|Me|My match|Confirm|Close|Gender|Match portrait",
  "Editar|Elige tu género|Avanzado · Lugar de nacimiento|Yo|Mi pareja ideal|Aceptar|Cerrar|Género|Foto de tu pareja",
  "Editar|Escolha o gênero|Avançado · Local de nascimento|Eu|Meu par|Confirmar|Fechar|Gênero|Foto do par",
  "Modifier|Choisis ton genre|Options avancées · Lieu de naissance|Moi|Mon âme sœur|Confirmer|Fermer|Genre|Portrait du partenaire",
  "Bearbeiten|Wähle dein Geschlecht|Erweitert · Geburtsort|Ich|Mein Match|Bestätigen|Schließen|Geschlecht|Partnerbild",
  "Изменить|Выберите пол|Дополнительно · Место рождения|Я|Моя пара|Готово|Закрыть|Пол|Фото пары",
  "編集|性別を選んでください|詳細設定・出生地|私|相性のいい人|決定|閉じる|性別|相手の写真",
  "编辑|请选择性别|高级设置 · 出生地|我|合拍的对象|确定|关闭|性别|对方照片",
];
export const words = rows.map((row, i) => (row + "|" + controls[i]).split("|"));
