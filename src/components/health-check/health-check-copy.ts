import type { Lang } from "@/lib/i18n/translations";

/** Interface copy for the health check that is not in health-check-translations (all 6 languages). */
export type Copy = {
  chosen: string;
  confirmReset: string;
  confirmYes: string;
  confirmNo: string;
  pickArea: string;
  pickSymptom: string;
  pickBoth: string;
  orList: string;
  area: string;
  change: string;
  /** Phone sheet handle: reveal more / less of the 3D body. */
  showMoreBody: string;
  showLessBody: string;
  left: string;
  right: string;
  doctorTitle: string;
  doctorBody: string;
  doctorBook: string;
  doctorNow: string;
  readAbout: string;
  selfCare: string;
  meaning: string;
  summaryFold: string;
  forWhom: string;
  forSelf: string;
  forChild: string;
  childNote: string;
  childRow: string;
  otherTitle: string;
  otherDescription: string;
  otherBody: string;
  otherAssistant: string;
  otherDoctor: string;
  alsoFeel: string;
  alsoFeelHint: string;
  listen: string;
  stopListening: string;
  largeText: string;
  bodyTypeLabel: string;
  bodyGeneral: string;
  bodyFemale: string;
  bodyGeneralHelper: string;
  exactSpot: string;
  exactSpotAny: string;
  whatItFeelsLike: string;
  sideLabel: string;
  bothSides: string;
  questionProgress: string;
  noExtraFinish: string;
  autoVoiceActive: string;
  sheetBadge: string;
  nextStepLabel: string;
  copySheet: string;
  copiedSheet: string;
  recommendationGiven: string;
  showingSpotSymptoms: string;
  showAllAreaSymptoms: string;
  qrRestoredBadge: string;
  openMenu: string;
  chooseArea: string;
  chooseSymptom: string;
  close: string;
  exactSpotHeading: string;
  exactSpotLead: string;
  exactSpotAnyHint: string;
  progressLabel: string;
  selectedTrailLabel: string;
  severityLead: string;
  durationLead: string;
  /** Label of the man or woman choice while the 3D body is on screen: it says which body is drawn. */
  bodyShownLabel: string;
  /** Exact-spot lead on phones, where the question sheet covers the body. */
  exactSpotLeadList: string;
  /** "Home care" wording for a mild mind and mood answer (the general one says rest and drink water). */
  mindLowIntro: string;
  /** Link from "see a doctor" results to the where-to-go guide (same words as the guide's own title). */
  noDoctorGuide: string;
  /** Helper hint on Step 2 reassuring users they can combine multiple symptoms (e.g. headache and stomachache). */
  multiSymptomHint: string;
  /** Heading for adding extra symptoms from another part of the body. */
  addFromOtherArea: string;
  /** Label above currently chosen extra symptoms list. */
  selectedExtrasLabel: string;
  /** Accessible remove action prefix for an extra symptom chip. */
  removeSymptomAria: string;
};

export const COPY: Record<Lang, Copy> = {
  ru: {
"showMoreBody": "Показать больше тела",
"showLessBody": "Показать меньше тела",
"bodyTypeLabel": "Тело",
"whatItFeelsLike": "Что вы чувствуете?",
"questionProgress": "Вопрос {current} из {total}",
"noExtraFinish": "Показать результат",
"autoVoiceActive": "Аудиогид включён",
"recommendationGiven": "Рекомендация готова",
"showingSpotSymptoms": "Варианты для: {spot}",
"showAllAreaSymptoms": "Все варианты",
"qrRestoredBadge": "Результат восстановлен из QR-кода",
"openMenu": "Открыть",
"chooseArea": "Выберите область тела",
"chooseSymptom": "Выберите симптом из списка",
"close": "Закрыть",
"exactSpotHeading": "Где именно в этой области?",
"exactSpotLead": "Нажмите на 3D-модель или выберите место ниже.",
"exactSpotAnyHint": "Болит не в одной точке или во всей области",
"progressLabel": "Ход проверки симптомов",
"selectedTrailLabel": "Выбранные ответы",
"severityLead": "Выберите, насколько симптомы мешают вам сейчас.",
"durationLead": "Выберите, как давно симптомы начались или повторяются.",
    bodyShownLabel: "Тело на экране",
    exactSpotLeadList: "Выберите место из списка.",
    mindLowIntro:
      "Сохраняйте привычный распорядок дня и поговорите с человеком, которому доверяете. Если за несколько дней не станет легче или станет хуже, обратитесь к семейному врачу.",
    noDoctorGuide: "Я не знаю, куда идти",
    multiSymptomHint: "Сначала выберите главный симптом. На следующем шаге можно добавить и другие, даже из другой части тела.",
    addFromOtherArea: "Добавить симптом из другой области тела",
    selectedExtrasLabel: "Добавленные симптомы",
    removeSymptomAria: "Убрать симптом",
























"bodyGeneral": "Мужчина",
"bodyFemale": "Женщина",
"bodyGeneralHelper": "Выберите вариант «женщина», чтобы включить симптомы женского здоровья и беременности.",
"exactSpot": "Точное место (необязательно)",
"exactSpotAny": "Вся область",
"sideLabel": "Сторона",
"bothSides": "Обе стороны",
"sheetBadge": "Памятка",
"nextStepLabel": "Рекомендуемый следующий шаг",
"copySheet": "Копировать памятку",
"copiedSheet": "Скопировано",

    chosen: "Выбрано",
    confirmReset: "Удалить ответы?",
    confirmYes: "Да, начать сначала",
    confirmNo: "Нет",
    pickArea: "Выберите область тела",
    pickSymptom: "Выберите симптом",
    pickBoth: "Выберите, насколько плохо и как долго",
    orList: "Или выберите из списка",
    area: "Область тела",
    change: "Изменить",
    left: "Слева",
    right: "Справа",
    doctorTitle: "Поговорите с врачом",
    doctorBody: "Бесплатно, с врачом-волонтером, по видео или телефону.",
    doctorBook: "Записаться к врачу",
    doctorNow: "Дежурный врач сейчас",
    readAbout: "Подробнее",
    selfCare: "Дома можно попробовать",
    meaning: "Что это может означать",
    summaryFold: "Резюме для врача",
    forWhom: "Для кого это?",
    forSelf: "Для меня",
    forChild: "Для ребенка",
    childNote: "Для детей домашние советы не всегда подходят. Не жди. Позвоните своему семейному врачу или педиатру.",
    childRow: "Для ребенка",
    otherTitle: "Что-то другое, или не уверен",
    otherDescription: "Здесь ничего не подходит.",
    otherBody: "Найдите ближайшую аптеку, кабинет врача или клинику рядом с вами.",
    otherAssistant: "Напишите помощнику",
    otherDoctor: "Поговорите с врачом",
    alsoFeel: "У вас также есть",
    alsoFeelHint: "Необязательно. Отметьте все, что у вас есть.",
    listen: "Слушать",
    stopListening: "Стоп",
    largeText: "Текст большего размера",
  },

  ro: {
    chosen: "Ai ales",
    confirmReset: "Ștergi răspunsurile?",
    confirmYes: "Da, de la capăt",
    confirmNo: "Nu",
    pickArea: "Alege o zonă",
    pickSymptom: "Alege un simptom",
    pickBoth: "Alege cât de tare și de când",
    orList: "Sau alege din listă",
    area: "Zona",
    change: "Schimbă",
    showMoreBody: "Arată mai mult din corp",
    showLessBody: "Arată mai puțin din corp",
    left: "stânga",
    right: "dreapta",
    doctorTitle: "Vorbește cu un medic",
    doctorBody: "Gratuit, cu un medic voluntar, prin video sau telefon.",
    doctorBook: "Programează",
    doctorNow: "Medic de gardă acum",
    readAbout: "Citește mai mult",
    selfCare: "Acasă, poți încerca",
    meaning: "Ce poate însemna",
    summaryFold: "Rezumat pentru medic",
    forWhom: "Pentru cine verifici?",
    forSelf: "Pentru mine",
    forChild: "Pentru un copil",
    childNote:
      "La copii, sfaturile pentru acasă nu se potrivesc mereu. Nu aștepta. Sună medicul de familie sau pediatrul.",
    childRow: "Pentru un copil",
    otherTitle: "Altceva sau nu știu",
    otherDescription: "Nimic de aici nu se potrivește.",
    otherBody: "Găsește cea mai apropiată farmacie, cabinet de medic de familie sau clinică lângă tine.",
    otherAssistant: "Scrie asistentului",
    otherDoctor: "Vorbește cu un medic",
    alsoFeel: "Mai ai și",
    alsoFeelHint: "Opțional. Bifează tot ce ai.",
    listen: "Ascultă",
    stopListening: "Oprește",
    largeText: "Text mai mare",
    bodyTypeLabel: "Corp",
    bodyGeneral: "Bărbat",
    bodyFemale: "Femeie",
    bodyGeneralHelper: "Alege opțiunea femeie pentru a include simptomele specifice femeilor și sarcinii.",
    exactSpot: "Locul mai exact (opțional)",
    exactSpotAny: "Toată zona",
    whatItFeelsLike: "Cum se simte?",
    sideLabel: "Partea",
    bothSides: "Ambele părți",
    questionProgress: "Întrebarea {current} din {total}",
    noExtraFinish: "Vezi rezultatul",
    autoVoiceActive: "Ghid audio activ",
    sheetBadge: "Fișă orientativă",
    nextStepLabel: "Pasul recomandat",
    copySheet: "Copiază fișa",
    copiedSheet: "Fișă copiată",
    recommendationGiven: "Recomandare oferită",
    showingSpotSymptoms: "Opțiuni pentru {spot}",
    showAllAreaSymptoms: "Toate opțiunile",
    qrRestoredBadge: "Rezultat reprodus prin scanare QR",
    openMenu: "Deschide",
    chooseArea: "Alege o zonă a corpului",
    chooseSymptom: "Alege un simptom din listă",
    close: "Închide",
    exactSpotHeading: "Unde mai exact în această zonă?",
    exactSpotLead: "Atinge direct pe corpul 3D sau alege locul mai jos.",
    exactSpotAnyHint: "Nu e într-un singur punct sau cuprinde toată zona",
    progressLabel: "Progresul verificării",
    selectedTrailLabel: "Răspunsuri alese până acum",
    severityLead: "Alege varianta care descrie cel mai bine cât te încurcă acum.",
    durationLead: "Alege de cât timp a început sau se repetă.",
    bodyShownLabel: "Corp afișat",
    exactSpotLeadList: "Alege locul din listă.",
    mindLowIntro:
      "Păstrează-ți programul zilnic și vorbește cu cineva de încredere. Dacă nu se ușurează în câteva zile sau se înrăutățește, mergi la medicul de familie.",
    noDoctorGuide: "Nu știu unde să merg",
    multiSymptomHint: "Alege mai întâi simptomul principal. Poți adăuga și alte simptome la pasul următor, chiar din altă zonă a corpului.",
    addFromOtherArea: "Adaugă un simptom din altă zonă a corpului",
    selectedExtrasLabel: "Simptome adăugate",
    removeSymptomAria: "Scoate simptomul",
  },
  en: {
    chosen: "Selected",
    confirmReset: "Clear your answers?",
    confirmYes: "Yes, start over",
    confirmNo: "No",
    pickArea: "Choose an area",
    pickSymptom: "Choose a symptom",
    pickBoth: "Choose how bad and how long",
    orList: "Or choose from the list",
    area: "Area",
    change: "Change",
    showMoreBody: "Show more of the body",
    showLessBody: "Show less of the body",
    left: "left",
    right: "right",
    doctorTitle: "Talk to a doctor",
    doctorBody: "Free, with a volunteer doctor, by video or phone.",
    doctorBook: "Book a call",
    doctorNow: "Doctor on call now",
    readAbout: "Read more",
    selfCare: "At home, you can try",
    meaning: "What it may mean",
    summaryFold: "Summary for the doctor",
    forWhom: "Who is this for?",
    forSelf: "For me",
    forChild: "For a child",
    childNote: "For children, home advice doesn't always fit. Don't wait. Call your family doctor or paediatrician.",
    childRow: "For a child",
    otherTitle: "Something else, or not sure",
    otherDescription: "Nothing here fits.",
    otherBody: "Find the closest pharmacy, family doctor practice or clinic near you.",
    otherAssistant: "Write to the assistant",
    otherDoctor: "Talk to a doctor",
    alsoFeel: "Do you also have",
    alsoFeelHint: "Optional. Tick everything you have.",
    listen: "Listen",
    stopListening: "Stop",
    largeText: "Larger text",
    bodyTypeLabel: "Body",
    bodyGeneral: "Male",
    bodyFemale: "Female",
    bodyGeneralHelper: "Select female to include women's health and pregnancy symptoms.",
    exactSpot: "Exact spot (optional)",
    exactSpotAny: "Whole area",
    whatItFeelsLike: "What does it feel like?",
    sideLabel: "Side",
    bothSides: "Both sides",
    questionProgress: "Question {current} of {total}",
    noExtraFinish: "See my result",
    autoVoiceActive: "Audio guide on",
    sheetBadge: "Guidance sheet",
    nextStepLabel: "Recommended next step",
    copySheet: "Copy sheet",
    copiedSheet: "Copied",
    recommendationGiven: "Recommendation given",
    showingSpotSymptoms: "Options for {spot}",
    showAllAreaSymptoms: "Show all options",
    qrRestoredBadge: "Result reproduced from QR scan",
    openMenu: "Open",
    chooseArea: "Choose a body area",
    chooseSymptom: "Choose a symptom from list",
    close: "Close",
    exactSpotHeading: "Where more specifically in this area?",
    exactSpotLead: "Tap directly on the 3D body or choose a spot below.",
    exactSpotAnyHint: "Not in one single point, or across the whole area",
    progressLabel: "Symptom check progress",
    selectedTrailLabel: "Answers chosen so far",
    severityLead: "Choose the option that best fits how much it affects your day.",
    durationLead: "Choose how long ago it started or has been coming back.",
    bodyShownLabel: "Body shown",
    exactSpotLeadList: "Choose the spot from the list.",
    mindLowIntro:
      "Keep your daily routine and talk to someone you trust. If it does not ease in a few days, or it gets worse, see your family doctor.",
    noDoctorGuide: "I don't know where to go",
    multiSymptomHint: "Pick your main symptom first. You can add other symptoms next, including from another body area.",
    addFromOtherArea: "Add a symptom from another body area",
    selectedExtrasLabel: "Additional symptoms chosen",
    removeSymptomAria: "Remove symptom",
  },
  sq: {
    chosen: "Zgjodhe",
    confirmReset: "Fshij përgjigjet?",
    confirmYes: "Po, nga e para",
    confirmNo: "Jo",
    pickArea: "Zgjidh një zonë",
    pickSymptom: "Zgjidh një simptomë",
    pickBoth: "Zgjidh sa fort dhe që kur",
    orList: "Ose zgjidh nga lista",
    area: "Zona",
    change: "Ndrysho",
    showMoreBody: "Shfaq më shumë nga trupi",
    showLessBody: "Shfaq më pak nga trupi",
    left: "majtas",
    right: "djathtas",
    doctorTitle: "Fol me një mjek",
    doctorBody: "Falas, me një mjek vullnetar, me video ose telefon.",
    doctorBook: "Rezervo",
    doctorNow: "Mjeku kujdestar tani",
    readAbout: "Lexo më shumë",
    selfCare: "Në shtëpi, mund të provosh",
    meaning: "Çfarë mund të jetë",
    summaryFold: "Përmbledhje për mjekun",
    forWhom: "Për kë po kontrollon?",
    forSelf: "Për mua",
    forChild: "Për një fëmijë",
    childNote:
      "Për fëmijët, këshillat për në shtëpi nuk vlejnë gjithmonë. Mos prit. Telefono mjekun e familjes ose pediatrin.",
    childRow: "Për një fëmijë",
    otherTitle: "Diçka tjetër ose nuk e di",
    otherDescription: "Asgjë këtu nuk më përshtatet.",
    otherBody: "Gjej farmacinë, mjekun e familjes ose klinikën më të afërt pranë teje.",
    otherAssistant: "Shkruaji asistentit",
    otherDoctor: "Fol me një mjek",
    alsoFeel: "Ke edhe",
    alsoFeelHint: "Opsionale. Shëno gjithçka që ke.",
    listen: "Dëgjo",
    stopListening: "Ndalo",
    largeText: "Tekst më i madh",
    bodyTypeLabel: "Trupi",
    bodyGeneral: "Mashkull",
    bodyFemale: "Femër",
    bodyGeneralHelper: "Zgjidh opsionin femër për të përfshirë simptomat e shëndetit të gruas dhe shtatzënisë.",
    exactSpot: "Vendi më i saktë (opsionale)",
    exactSpotAny: "E gjithë zona",
    whatItFeelsLike: "Si ndihet?",
    sideLabel: "Ana",
    bothSides: "Të dyja anët",
    questionProgress: "Pyetja {current} nga {total}",
    noExtraFinish: "Shiko rezultatin",
    autoVoiceActive: "Udhëzuesi me zë aktiv",
    sheetBadge: "Fletë orientuese",
    nextStepLabel: "Hapi i rekomanduar",
    copySheet: "Kopjo fletën",
    copiedSheet: "U kopjua",
    recommendationGiven: "Rekomandimi i dhënë",
    showingSpotSymptoms: "Mundësitë për {spot}",
    showAllAreaSymptoms: "Të gjitha mundësitë",
    qrRestoredBadge: "Rezultati u hap nga skanimi QR",
    openMenu: "Hap",
    chooseArea: "Zgjidh një zonë të trupit",
    chooseSymptom: "Zgjidh një simptomë nga lista",
    close: "Mbyll",
    exactSpotHeading: "Ku më saktë në këtë zonë?",
    exactSpotLead: "Prek direkt në trupin 3D ose zgjidh vendin më poshtë.",
    exactSpotAnyHint: "Nuk është në një pikë të vetme ose përfshin gjithë zonën",
    progressLabel: "Ecuria e kontrollit",
    selectedTrailLabel: "Përgjigjet e zgjedhura deri tani",
    severityLead: "Zgjidh variantin që tregon më mirë sa të pengon tani.",
    durationLead: "Zgjidh prej sa kohësh ka filluar ose përsëritet.",
    bodyShownLabel: "Trupi i shfaqur",
    exactSpotLeadList: "Zgjidh vendin nga lista.",
    mindLowIntro:
      "Mbaj rutinën e përditshme dhe fol me dikë që i beson. Nëse nuk lehtësohet për disa ditë ose përkeqësohet, shko te mjeku i familjes.",
    noDoctorGuide: "Nuk e di ku të shkoj",
    multiSymptomHint: "Zgjidh fillimisht simptomën kryesore. Në hapin tjetër mund të shtosh edhe simptoma nga një zonë tjetër e trupit.",
    addFromOtherArea: "Shto simptomë nga një zonë tjetër e trupit",
    selectedExtrasLabel: "Simptoma shtesë të zgjedhura",
    removeSymptomAria: "Hiq simptomën",
  },
  it: {
    chosen: "Hai scelto",
    confirmReset: "Cancelli le risposte?",
    confirmYes: "Sì, ricomincia",
    confirmNo: "No",
    pickArea: "Scegli una zona",
    pickSymptom: "Scegli un sintomo",
    pickBoth: "Scegli intensità e durata",
    orList: "Oppure scegli dall'elenco",
    area: "Zona",
    change: "Cambia",
    showMoreBody: "Mostra più del corpo",
    showLessBody: "Mostra meno del corpo",
    left: "sinistra",
    right: "destra",
    doctorTitle: "Parla con un medico",
    doctorBody: "Gratis, con un medico volontario, in video o al telefono.",
    doctorBook: "Prenota",
    doctorNow: "Medico di guardia ora",
    readAbout: "Leggi di più",
    selfCare: "A casa puoi provare",
    meaning: "Cosa può significare",
    summaryFold: "Riepilogo per il medico",
    forWhom: "Per chi è il controllo?",
    forSelf: "Per me",
    forChild: "Per un bambino",
    childNote:
      "Per i bambini i consigli per casa non vanno sempre bene. Non aspettare. Chiama il medico di famiglia o il pediatra.",
    childRow: "Per un bambino",
    otherTitle: "Altro, o non so",
    otherDescription: "Nessuna di queste descrizioni va bene.",
    otherBody: "Trova la farmacia, il medico di famiglia o l'ambulatorio più vicino a te.",
    otherAssistant: "Scrivi all'assistente",
    otherDoctor: "Parla con un medico",
    alsoFeel: "Hai anche",
    alsoFeelHint: "Facoltativo. Spunta tutto quello che hai.",
    listen: "Ascolta",
    stopListening: "Ferma",
    largeText: "Testo più grande",
    bodyTypeLabel: "Corpo",
    bodyGeneral: "Uomo",
    bodyFemale: "Donna",
    bodyGeneralHelper: "Seleziona l'opzione donna per includere i sintomi legati alla salute femminile e alla gravidanza.",
    exactSpot: "Punto più preciso (facoltativo)",
    exactSpotAny: "Tutta la zona",
    whatItFeelsLike: "Come si sente?",
    sideLabel: "Lato",
    bothSides: "Entrambi i lati",
    questionProgress: "Domanda {current} di {total}",
    noExtraFinish: "Vedi il risultato",
    autoVoiceActive: "Guida vocale attiva",
    sheetBadge: "Scheda orientativa",
    nextStepLabel: "Passo consigliato",
    copySheet: "Copia scheda",
    copiedSheet: "Copiato",
    recommendationGiven: "Raccomandazione fornita",
    showingSpotSymptoms: "Opzioni per {spot}",
    showAllAreaSymptoms: "Tutte le opzioni",
    qrRestoredBadge: "Risultato riprodotto da scansione QR",
    openMenu: "Apri",
    chooseArea: "Scegli una parte del corpo",
    chooseSymptom: "Scegli un sintomo dall'elenco",
    close: "Chiudi",
    exactSpotHeading: "Dove più di preciso in questa zona?",
    exactSpotLead: "Tocca direttamente sul corpo 3D oppure scegli il punto qui sotto.",
    exactSpotAnyHint: "Non è in un solo punto oppure riguarda tutta la zona",
    progressLabel: "Avanzamento del controllo",
    selectedTrailLabel: "Risposte scelte finora",
    severityLead: "Scegli l'opzione che descrive meglio quanto ti limita adesso.",
    durationLead: "Scegli da quanto tempo è iniziato o si ripete.",
    bodyShownLabel: "Corpo mostrato",
    exactSpotLeadList: "Scegli il punto dall'elenco.",
    mindLowIntro:
      "Mantieni le tue abitudini di ogni giorno e parla con una persona di cui ti fidi. Se non migliora in pochi giorni o peggiora, vai dal medico di famiglia.",
    noDoctorGuide: "Non so dove andare",
    multiSymptomHint: "Scegli prima il sintomo principale. Nel passo successivo puoi aggiungerne altri, anche di un'altra parte del corpo.",
    addFromOtherArea: "Aggiungi un sintomo da un'altra zona del corpo",
    selectedExtrasLabel: "Altri sintomi aggiunti",
    removeSymptomAria: "Rimuovi sintomo",
  },
  hr: {
    chosen: "Odabrano",
    confirmReset: "Obrisati tvoje odgovore?",
    confirmYes: "Da, kreni ispočetka",
    confirmNo: "Ne",
    pickArea: "Odaberi područje",
    pickSymptom: "Odaberi simptom",
    pickBoth: "Odaberi jačinu i trajanje",
    orList: "Ili odaberi s popisa",
    area: "Područje",
    change: "Promijeni",
    showMoreBody: "Prikaži više tijela",
    showLessBody: "Prikaži manje tijela",
    left: "lijevo",
    right: "desno",
    doctorTitle: "Razgovaraj s liječnikom",
    doctorBody: "Besplatno, s liječnikom volonterom, putem videa ili telefona.",
    doctorBook: "Dogovori poziv",
    doctorNow: "Dežurni liječnik sada",
    readAbout: "Pročitaj više",
    selfCare: "Kod kuće možeš pokušati",
    meaning: "Što to može značiti",
    summaryFold: "Sažetak za liječnika",
    forWhom: "Za koga provjeravaš?",
    forSelf: "Za sebe",
    forChild: "Za dijete",
    childNote:
      "Kod djece kućni savjeti ne vrijede uvijek. Nemoj čekati. Nazovi obiteljskog liječnika ili pedijatra.",
    childRow: "Za dijete",
    otherTitle: "Nešto drugo ili nisam siguran",
    otherDescription: "Ništa od navedenog mi ne odgovara.",
    otherBody: "Pronađi najbližu ljekarnu, obiteljskog liječnika ili kliniku u svojoj blizini.",
    otherAssistant: "Napiši asistentu",
    otherDoctor: "Razgovaraj s liječnikom",
    alsoFeel: "Imaš li također",
    alsoFeelHint: "Nije obavezno. Označi sve što osjećaš.",
    listen: "Poslušaj",
    stopListening: "Zaustavi",
    largeText: "Veći tekst",
    bodyTypeLabel: "Tijelo",
    bodyGeneral: "Muškarac",
    bodyFemale: "Žena",
    bodyGeneralHelper: "Odaberi opciju žena kako bi se uključili simptomi ženskog zdravlja i trudnoće.",
    exactSpot: "Točnije mjesto (nije obavezno)",
    exactSpotAny: "Cijelo područje",
    whatItFeelsLike: "Kakav je osjećaj?",
    sideLabel: "Strana",
    bothSides: "Obje strane",
    questionProgress: "Pitanje {current} od {total}",
    noExtraFinish: "Pogledaj rezultat",
    autoVoiceActive: "Glasovni vodič uključen",
    sheetBadge: "Orijentacijski list",
    nextStepLabel: "Preporučeni korak",
    copySheet: "Kopiraj list",
    copiedSheet: "Kopirano",
    recommendationGiven: "Dana preporuka",
    showingSpotSymptoms: "Opcije za {spot}",
    showAllAreaSymptoms: "Prikaži sve opcije",
    qrRestoredBadge: "Rezultat učitan skeniranjem QR koda",
    openMenu: "Otvori",
    chooseArea: "Odaberi dio tijela",
    chooseSymptom: "Odaberi simptom s popisa",
    close: "Zatvori",
    exactSpotHeading: "Gdje točnije u ovom području?",
    exactSpotLead: "Dodirni izravno 3D tijelo ili odaberi mjesto ispod.",
    exactSpotAnyHint: "Nije u jednoj točki ili zahvaća cijelo područje",
    progressLabel: "Napredak provjere",
    selectedTrailLabel: "Dosad odabrani odgovori",
    severityLead: "Odaberi opciju koja najbolje opisuje koliko ti sada smeta.",
    durationLead: "Odaberi koliko dugo traje ili se ponavlja.",
    bodyShownLabel: "Prikazano tijelo",
    exactSpotLeadList: "Odaberi mjesto s popisa.",
    mindLowIntro:
      "Drži se svoje dnevne rutine i razgovaraj s nekim kome vjeruješ. Ako ne popusti za nekoliko dana ili se pogorša, javi se obiteljskom liječniku.",
    noDoctorGuide: "Ne znam kamo otići",
    multiSymptomHint: "Prvo odaberi glavni simptom. U sljedećem koraku možeš dodati i druge simptome iz bilo kojeg dijela tijela.",
    addFromOtherArea: "Dodaj simptom iz drugog dijela tijela",
    selectedExtrasLabel: "Dodani simptomi",
    removeSymptomAria: "Ukloni simptom",
  },
  rom: {
    chosen: "Alosardjan",
    confirmReset: "Khosas le anglalipnata?",
    confirmYes: "Va, katar o shirdipen",
    confirmNo: "Na",
    pickArea: "Alosar jekh than",
    pickSymptom: "Alosar jekh simptoma",
    pickBoth: "Alosar sode zurales thaj de kana",
    orList: "Vaj alosar katar i lista",
    area: "Than",
    change: "Paruv",
    showMoreBody: "Sikav maj but anda o trupo",
    showLessBody: "Sikav maj tsera anda o trupo",
    left: "stingo",
    right: "chacho",
    doctorTitle: "Vorbin jekhe doktorestar",
    doctorBody: "Bi lovengo, jekhe doktoresa, prekal video vaj telefono.",
    doctorBook: "Ker programacia",
    doctorNow: "Doktori pe straza akana",
    readAbout: "Ginav maj but",
    selfCare: "Khere shaj zumaves",
    meaning: "So shaj znachinel",
    summaryFold: "Skurto lil vash o doktori",
    forWhom: "Vash kaste dikhes?",
    forSelf: "Vash mande",
    forChild: "Vash jekh chavoro",
    childNote:
      "Ko chavore le svatura vash khere na maladjon svako data. Ma azhuker. Akhar e familijake doktores vaj e pediatros.",
    childRow: "Vash jekh chavoro",
    otherTitle: "Aver vareso vaj na dzanav",
    otherDescription: "Khanchi kathe na maladjol.",
    otherBody: "Arakh i maj pashe farmacia, familijako doktori vaj klinika pashe tute.",
    otherAssistant: "Ramov le azhutitoreske",
    otherDoctor: "Vorbin jekhe doktorestar",
    alsoFeel: "Si tut vi",
    alsoFeelHint: "Te manges. Alosar sa so si tut.",
    listen: "Ashun",
    stopListening: "Achav",
    largeText: "Maj baro teksto",
    bodyTypeLabel: "Trupo",
    bodyGeneral: "Mursh",
    bodyFemale: "Dzhuvli",
    bodyGeneralHelper: "Alosar dzhuvli te sikaven pes vi le simptomurya vash dzhuvlyango sastipen thaj khamnimos.",
    exactSpot: "Maj chacho than (te manges)",
    exactSpotAny: "Sasto than",
    whatItFeelsLike: "Sar hatjarel pes?",
    sideLabel: "Riga",
    bothSides: "Li duj riga",
    questionProgress: "Phuchimos {current} katar {total}",
    noExtraFinish: "Dikh o rezultato",
    autoVoiceActive: "Glasosko gido puterdo",
    sheetBadge: "Orientacijako lil",
    nextStepLabel: "Rekomandime paso",
    copySheet: "Kopijisar o lil",
    copiedSheet: "Kopijime",
    recommendationGiven: "Dini rekomandacia",
    showingSpotSymptoms: "Opcije vash {spot}",
    showAllAreaSymptoms: "Sa le opcije",
    qrRestoredBadge: "Rezultato puterdo katar o QR kodo",
    openMenu: "Putr",
    chooseArea: "Aloshar ekhe truposko kotor",
    chooseSymptom: "Aloshar ekhe simtomo katar o listo",
    close: "Phandav",
    exactSpotHeading: "Kaj maj chaches and-akava than?",
    exactSpotLead: "Azba direktno pe 3D trupo vaj alosar o than maj telal.",
    exactSpotAnyHint: "Naj numa and-jekh punkto vaj si and-o sasto than",
    progressLabel: "Progreso e dikhimasko",
    selectedTrailLabel: "Anglalipnata alosarde dji akana",
    severityLead: "Alosar so sikavel maj mishto sode pharo si tuke akana.",
    durationLead: "Alosar de sode vrama shirdilo vaj avel palpale.",
    bodyShownLabel: "Sikavdo trupo",
    exactSpotLeadList: "Alosar o than katar i lista.",
    mindLowIntro:
      "Inker tiro divesesko programo thaj vorbin jekhe pachaime manushesa. Te na lokhjol ande xanci dive vaj avel maj nasul, dzha ko familijako doktori.",
    noDoctorGuide: "Na dzanav kaj te djav",
    multiSymptomHint: "Alosar maj anglal o maj baro simptomo. Pala kado shaj thos vi aver simptome katar aver kotor e truposko.",
    addFromOtherArea: "Tho jekh simptomo katar aver than e truposko",
    selectedExtrasLabel: "Aver alosarde simptome",
    removeSymptomAria: "Inkal o simptomo",
  },
};
