# Rifà tutte le immagini degli effetti: python 3.13 con bpy 5.3.1, numpy e pillow. Poi: python post.py
mkdir -p out; export SPP=30
m=$1; shift; printf '%s\n' "$@" | xargs -P2 -I{} python $m.py {}
# bash tutti.sh oggetti5 babbo elfo renna albero festa corona torta cilindro velo fiori tocco alloro strega diavolo zucca gatto coniglio aureola cowboy pirata chef cuori sole cuoriocchi stelleocchi tondi pixel neve alberiocchi veneziana tigre nasorosso cane micio carota manubrio folti sottili barbababbo barbanera vampiro bacio rosa papillon sciarpa guance stelline orecchiecane lingua
# bash tutti.sh oggetti7 arancia patata biscotto pallina toast girasole avocado luna unicorno orso topo volpe maiale musomaiale leone anno sombrero vichingo cuffie sci farfalle monocolo luci regalo palladineve astronauta
# bash tutti.sh oggetti8 pallone basket anguria limone fragola ciambella pizza uovo panettone formaggio zuccona cactus tiara afro clownparrucca romano faraone sub ciuccio hawaii perle medaglia cravatta bombetta basco rana antenne antennecuore mucca aviatore tridocchi groucho leccalecca trombetta capodanno mago
# feste: tutti.sh oggetti9 campana calza palloncino pallonoro pacco calici anelli fantasma uovopasqua paperella candela diploma orsetto scopa pallaspiaggia stellamarina cuorelucido colomba 
