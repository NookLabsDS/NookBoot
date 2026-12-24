# Rifà tutte le immagini degli effetti: python 3.13 con bpy 5.3.1, numpy e pillow. Poi: python post.py
mkdir -p out; export SPP=30
shift; printf '%s\n' "$@" | xargs -P2 -I{} python oggetti5.py {}
# bash tutti.sh oggetti5 babbo elfo renna albero festa corona torta cilindro velo fiori tocco alloro strega diavolo zucca gatto coniglio aureola cowboy pirata chef cuori sole cuoriocchi stelleocchi tondi pixel neve alberiocchi veneziana tigre nasorosso cane micio carota manubrio folti sottili barbababbo barbanera vampiro bacio rosa papillon sciarpa guance stelline orecchiecane lingua
