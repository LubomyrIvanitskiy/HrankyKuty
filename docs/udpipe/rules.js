// Only move сі next to a known verb within a short, unambiguous phrase.
function normalizeDialect(text){
  const forms={
    'друт':'друться','друть':'друться','деруть':'деруться','диве':'дивиться',
    'вдіниш':'вдягнешся','дивлю':'дивлюся','дивиш':'дивишся','дивить':'дивиться',
    'дивила':'дивилася','дивив':'дивився','дивили':'дивилися','подивила':'подивилася',
    'подивив':'подивився','забив':'забився','забила':'забилася','змучили':'змучилися',
    'змучив':'змучився','змучила':'змучилася','мию':'миюся','миє':'миється',
    'миють':'миються','смію':'сміюся','сміє':'сміється','сміють':'сміються',
    'боїш':'боїшся','бою':'боюся','боїть':'боїться','боять':'бояться',
    'вмив':'вмився','вмила':'вмилася','вмили':'вмилися','вернув':'вернувся',
    'вернула':'вернулася','вернули':'вернулися','вчить':'вчиться','вчу':'вчуся'
  }
  const changes=[]
  const cap=(a,b)=>a[0]===a[0].toUpperCase()?b[0].toUpperCase()+b.slice(1):b
  const wordBoundary='(?=$|[^\\p{L}\\p{M}ʼ’\x27-])'
  const pattern=new RegExp("(?<![\\p{L}\\p{M}ʼ’-])(?:(сти)[ \t]+)?сі[ \t]+((?:(?:не|вже|ще|так|дуже|там|тут|я|ти|ми|ви|він|вона|вони)[ \t]+){0,3})([а-яіїєґ]+)"+wordBoundary,'giu')
  const value=text.replace(pattern,(phrase,aux,middle,verb)=>{
    const form=forms[verb.toLowerCase()]
    if(!form)return phrase
    if(aux&&!form.endsWith('лися'))return phrase
    const result=cap(phrase,(aux?'ви ':'')+middle+form)
    changes.push(phrase+' → '+result)
    return result
  })
  return {value,changes}
}
