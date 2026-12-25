// UDPipe Ukrainian-IU UD 2.5
const examples = [["Шо будеш робила?","Шо с ти робили їсти, Ганно?","Вже би м була їхала.","Нігди під ноги сі не диве.","Вже сти сі змучили?","Вони сі друт.","Нім я сі подивила.","Пішов з вуйком рибу лапати.","Нині зимно.","Пив ям. Пив єс. Пили сти. Пили смо.","Би м був їхав. Би с був їхав. Би сте були їхали. Би смо були їхали."],["Що будеш робити?","Що ви робили їсти, Ганно?","Я б уже була їхала.","Пішов із дядьком ловити рибу.","Ви вже змучилися?","Вони б’ються.","Ніколи під ноги не дивиться.","Сьогодні холодно.","Він живе тут.","Живе дерево.","Я пив. Ти пив. Ви пили. Ми пили.","Я б був їхав. Ти б був їхав. Ви б були їхали. Ми б були їхали."]]
const samples = [
  [
    "Що будеш робити?",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Що будеш робити?\n1\tЩо\tщо\tPRON\tPq--nnsan\tAnimacy=Inan|Case=Acc|Gender=Neut|Number=Sing|PronType=Int\t3\tobj\t_\t_\n2\tбудеш\tбути\tAUX\tVapif2s\tAspect=Imp|Mood=Ind|Number=Sing|Person=2|Tense=Fut|VerbForm=Fin\t3\taux\t_\t_\n3\tробити\tробити\tVERB\tVmpn\tAspect=Imp|VerbForm=Inf\t0\troot\t_\tSpaceAfter=No\n4\t?\t?\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Що ви робили їсти, Ганно?",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Що ви робили їсти, Ганно?\n1\tЩо\tщо\tSCONJ\tCss\t_\t3\tmark\t_\t_\n2\tви\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t3\tnsubj\t_\t_\n3\tробили\tробити\tVERB\tVmpis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\t_\n4\tїсти\tїсти\tVERB\tVmpn\tAspect=Imp|VerbForm=Inf\t3\txcomp\t_\tSpaceAfter=No\n5\t,\t,\tPUNCT\tU\t_\t6\tpunct\t_\t_\n6\tГанно\tГанно\tADV\tRp\tDegree=Pos\t3\tconj\t_\tSpaceAfter=No\n7\t?\t?\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Я б уже була їхала.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Я б уже була їхала.\n1\tЯ\tя\tPRON\tPp-1-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=1|PronType=Prs\t5\tnsubj\t_\t_\n2\tб\tб\tAUX\tQ\tMood=Cnd\t5\taux\t_\t_\n3\tуже\tуже\tADV\tR\t_\t5\tadvmod\t_\t_\n4\tбула\tбути\tAUX\tVapis-sf\tAspect=Imp|Gender=Fem|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t5\tcop\t_\t_\n5\tїхала\tїхати\tVERB\tVmpis-sf\tAspect=Imp|Gender=Fem|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n6\t.\t.\tPUNCT\tU\t_\t5\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Ніколи під ноги не дивиться.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Ніколи під ноги не дивиться.\n1\tНіколи\tніколи\tADV\tPz------r\tPronType=Neg\t5\tadvmod\t_\t_\n2\tпід\tпід\tADP\tSpsa\tCase=Acc\t3\tcase\t_\t_\n3\tноги\tнога\tNOUN\tNcfpan\tAnimacy=Inan|Case=Acc|Gender=Fem|Number=Plur\t5\tobl\t_\t_\n4\tне\tне\tPART\tQ\tPolarity=Neg\t5\tadvmod\t_\t_\n5\tдивиться\tдивитися\tVERB\tVmpip3s\tAspect=Imp|Mood=Ind|Number=Sing|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n6\t.\t.\tPUNCT\tU\t_\t5\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Ви вже змучилися?",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Ви вже змучилися?\n1\tВи\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t3\tnsubj\t_\t_\n2\tвже\tвже\tADV\tR\t_\t3\tadvmod\t_\t_\n3\tзмучилися\tзмучитися\tVERB\tVmeis-p\tAspect=Perf|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n4\t?\t?\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Вони б’ються.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Вони б’ються.\n1\tВони\tвони\tPRON\tPp-3--pnn\tCase=Nom|Number=Plur|Person=3|PronType=Prs\t2\tnsubj\t_\t_\n2\tб’ються\tб’тися\tVERB\tVmpip3p\tAspect=Imp|Mood=Ind|Number=Plur|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Поки я подивилася.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Поки я подивилася.\n1\tПоки\tпоки\tADV\tPd------r\tPronType=Dem\t3\tadvmod\t_\t_\n2\tя\tя\tPRON\tPp-1-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=1|PronType=Prs\t3\tnsubj\t_\t_\n3\tподивилася\tподивитися\tVERB\tVmeis-sf\tAspect=Perf|Gender=Fem|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n4\t.\t.\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Пішов із дядьком ловити рибу.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Пішов із дядьком ловити рибу.\n1\tПішов\tпіти\tVERB\tVmeis-sm\tAspect=Perf|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\t_\n2\tіз\tіз\tADP\tSpsi\tCase=Ins\t3\tcase\t_\t_\n3\tдядьком\tдядько\tNOUN\tNcmsiy\tAnimacy=Anim|Case=Ins|Gender=Masc|Number=Sing\t4\tobl\t_\t_\n4\tловити\tловити\tVERB\tVmpn\tAspect=Imp|VerbForm=Inf\t1\txcomp\t_\t_\n5\tрибу\tриба\tNOUN\tNcfsay\tAnimacy=Anim|Case=Acc|Gender=Fem|Number=Sing\t4\tobj\t_\tSpaceAfter=No\n6\t.\t.\tPUNCT\tU\t_\t1\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Сьогодні холодно.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Сьогодні холодно.\n1\tСьогодні\tсьогодні\tADV\tR\t_\t2\tadvmod\t_\t_\n2\tхолодно\tхолодно\tADV\tRp\tDegree=Pos\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Я пив. Ти пив. Ви пили. Ми пили.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Я пив.\n1\tЯ\tя\tPRON\tPp-1-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=1|PronType=Prs\t2\tnsubj\t_\t_\n2\tпив\tпити\tVERB\tVmpis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\t_\n\n# sent_id = 2\n# text = Ти пив.\n1\tТи\tти\tPRON\tPp-2-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=2|PronType=Prs\t2\tnsubj\t_\t_\n2\tпив\tпити\tVERB\tVmpis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\t_\n\n# sent_id = 3\n# text = Ви пили.\n1\tВи\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t2\tnsubj\t_\t_\n2\tпили\tпити\tVERB\tVmeis-p\tAspect=Perf|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\t_\n\n# sent_id = 4\n# text = Ми пили.\n1\tМи\tми\tPRON\tPp-1-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=1|PronType=Prs\t2\tnsubj\t_\t_\n2\tпили\tпити\tVERB\tVmpis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Я б був їхав. Ти б був їхав. Ви б були їхали. Ми б були їхали.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Я б був їхав.\n1\tЯ\tя\tPRON\tPp-1-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=1|PronType=Prs\t4\tnsubj\t_\t_\n2\tб\tб\tAUX\tQ\tMood=Cnd\t4\taux\t_\t_\n3\tбув\tбути\tAUX\tVapis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t4\taux\t_\t_\n4\tїхав\tїхати\tVERB\tVmpis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n5\t.\t.\tPUNCT\tU\t_\t4\tpunct\t_\t_\n\n# sent_id = 2\n# text = Ти б був їхав.\n1\tТи\tти\tPRON\tPp-2-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=2|PronType=Prs\t4\tnsubj\t_\t_\n2\tб\tб\tAUX\tQ\tMood=Cnd\t4\taux\t_\t_\n3\tбув\tбути\tAUX\tVapis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t4\taux\t_\t_\n4\tїхав\tїхати\tVERB\tVmpis-sm\tAspect=Imp|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n5\t.\t.\tPUNCT\tU\t_\t4\tpunct\t_\t_\n\n# sent_id = 3\n# text = Ви б були їхали.\n1\tВи\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t4\tnsubj\t_\t_\n2\tб\tб\tAUX\tQ\tMood=Cnd\t4\taux\t_\t_\n3\tбули\tбути\tAUX\tVapis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t4\taux\t_\t_\n4\tїхали\tїхати\tVERB\tVmpis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n5\t.\t.\tPUNCT\tU\t_\t4\tpunct\t_\t_\n\n# sent_id = 4\n# text = Ми б були їхали.\n1\tМи\tми\tPRON\tPp-1-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=1|PronType=Prs\t4\tnsubj\t_\t_\n2\tб\tб\tAUX\tQ\tMood=Cnd\t4\taux\t_\t_\n3\tбули\tбути\tAUX\tVapis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t4\taux\t_\t_\n4\tїхали\tїхати\tVERB\tVmpis-p\tAspect=Imp|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n5\t.\t.\tPUNCT\tU\t_\t4\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Він живе тут.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Він живе тут.\n1\tВін\tвін\tPRON\tPp-3m-snn\tCase=Nom|Gender=Masc|Number=Sing|Person=3|PronType=Prs\t2\tnsubj\t_\t_\n2\tживе\tжити\tVERB\tVmpip3s\tAspect=Imp|Mood=Ind|Number=Sing|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\t_\n3\tтут\tтут\tADV\tPd------r\tPronType=Dem\t2\tadvmod\t_\tSpaceAfter=No\n4\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Живе дерево.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Живе дерево.\n1\tЖиве\tжити\tADJ\tAo-nsns\tCase=Nom|Gender=Neut|Number=Sing\t2\tamod\t_\t_\n2\tдерево\tдерево\tNOUN\tNcnsnn\tAnimacy=Inan|Case=Nom|Gender=Neut|Number=Sing\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ]
]
