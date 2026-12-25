// UDPipe Ukrainian-IU UD 2.5, processed with rules.js
const samples = [
  [
    "Пішов із дядьком ловити рибу.",
    "Пішов із дядьком ловити рибу.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Пішов із дядьком ловити рибу.\n1\tПішов\tпіти\tVERB\tVmeis-sm\tAspect=Perf|Gender=Masc|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\t_\n2\tіз\tіз\tADP\tSpsi\tCase=Ins\t3\tcase\t_\t_\n3\tдядьком\tдядько\tNOUN\tNcmsiy\tAnimacy=Anim|Case=Ins|Gender=Masc|Number=Sing\t4\tobl\t_\t_\n4\tловити\tловити\tVERB\tVmpn\tAspect=Imp|VerbForm=Inf\t1\txcomp\t_\t_\n5\tрибу\tриба\tNOUN\tNcfsay\tAnimacy=Anim|Case=Acc|Gender=Fem|Number=Sing\t4\tobj\t_\tSpaceAfter=No\n6\t.\t.\tPUNCT\tU\t_\t1\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Дочку любить мати.",
    "Дочку любить мати.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Дочку любить мати.\n1\tДочку\tдочка\tNOUN\tNcfsay\tAnimacy=Anim|Case=Acc|Gender=Fem|Number=Sing\t2\tobj\t_\t_\n2\tлюбить\tлюбити\tVERB\tVmpip3s\tAspect=Imp|Mood=Ind|Number=Sing|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\t_\n3\tмати\tмат\tVERB\tVmpn\tAspect=Imp|VerbForm=Inf\t2\txcomp\t_\tSpaceAfter=No\n4\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Ви вже змучилися?",
    "Ви вже змучилися?",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Ви вже змучилися?\n1\tВи\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t3\tnsubj\t_\t_\n2\tвже\tвже\tADV\tR\t_\t3\tadvmod\t_\t_\n3\tзмучилися\tзмучитися\tVERB\tVmeis-p\tAspect=Perf|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n4\t?\t?\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Вже сти сі змучили?",
    "Вже ви змучилися?",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Вже ви змучилися?\n1\tВже\tвже\tADV\tR\t_\t3\tadvmod\t_\t_\n2\tви\tви\tPRON\tPp-2-ypnn\tAnimacy=Anim|Case=Nom|Number=Plur|Person=2|PronType=Prs\t3\tnsubj\t_\t_\n3\tзмучилися\tзмучитися\tVERB\tVmeis-p\tAspect=Perf|Mood=Ind|Number=Plur|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n4\t?\t?\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Вони сі друт.",
    "Вони друться.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Вони друться.\n1\tВони\tвони\tPRON\tPp-3--pnn\tCase=Nom|Number=Plur|Person=3|PronType=Prs\t2\tnsubj\t_\t_\n2\tдруться\tдрутися\tVERB\tVmpip3s\tAspect=Imp|Mood=Ind|Number=Sing|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n3\t.\t.\tPUNCT\tU\t_\t2\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Нігди під ноги сі не диве.",
    "Нігди під ноги не дивиться.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Нігди під ноги не дивиться.\n1\tНігди\tНігди\tNOUN\tNcmpnn\tAnimacy=Inan|Case=Nom|Gender=Masc|Number=Plur\t5\tnsubj\t_\t_\n2\tпід\tпід\tADP\tSpsa\tCase=Acc\t3\tcase\t_\t_\n3\tноги\tнога\tNOUN\tNcfpan\tAnimacy=Inan|Case=Acc|Gender=Fem|Number=Plur\t5\tobl\t_\t_\n4\tне\tне\tPART\tQ\tPolarity=Neg\t5\tadvmod\t_\t_\n5\tдивиться\tдивитися\tVERB\tVmpip3s\tAspect=Imp|Mood=Ind|Number=Sing|Person=3|Tense=Pres|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n6\t.\t.\tPUNCT\tU\t_\t5\tpunct\t_\tSpacesAfter=\\n\n\n"
  ],
  [
    "Нім я сі подивила.",
    "Нім я подивилася.",
    "# newdoc\n# newpar\n# sent_id = 1\n# text = Нім я подивилася.\n1\tНім\tвін\tADJ\tY\tAbbr=Yes|Case=Nom|Gender=Neut|Number=Sing|Uninflect=Yes\t3\tamod\t_\t_\n2\tя\tя\tPRON\tPp-1-ysnn\tAnimacy=Anim|Case=Nom|Number=Sing|Person=1|PronType=Prs\t3\tnsubj\t_\t_\n3\tподивилася\tподивитися\tVERB\tVmeis-sf\tAspect=Perf|Gender=Fem|Mood=Ind|Number=Sing|Tense=Past|VerbForm=Fin\t0\troot\t_\tSpaceAfter=No\n4\t.\t.\tPUNCT\tU\t_\t3\tpunct\t_\tSpacesAfter=\\n\n\n"
  ]
]
