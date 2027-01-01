import type { Language } from '../../shared/i18n';

const lines = (text: string) => text.trim().split('\n').map((l) => l.trim());

/** Traditional proverbs in the languages written with Latin letters. */
const SAYINGS: Partial<Record<Language, readonly string[]>> & { en: readonly string[] } = {
  en: lines(`
    The early bird catches the worm, but the second mouse gets the cheese.
    Actions speak louder than words.
    Do not count your chickens before they are hatched.
    A journey of a thousand miles begins with a single step.
    People who live in glass houses should not throw stones.
    When the cat is away, the mice will play.
    You can lead a horse to water, but you cannot make it drink.
    Too many cooks spoil the broth, but many hands make light work.
    The grass is always greener on the other side of the fence.
    All that glitters is not gold.
    A bird in the hand is worth two in the bush.
    Birds of a feather flock together.
    Do not put all your eggs in one basket.
    Every cloud has a silver lining.
    Give him an inch and he will take a mile.
    Good things come to those who wait.
    If at first you do not succeed, try, try again.
    It is no use crying over spilt milk.
    Laughter is the best medicine.
    Look before you leap.
    Necessity is the mother of invention.
    Never look a gift horse in the mouth.
    One swallow does not make a summer.
    Practice makes perfect.
    Rome was not built in a day.
    The apple does not fall far from the tree.
    The pen is mightier than the sword.
    There is no smoke without fire.
    Where there is a will, there is a way.
    You cannot teach an old dog new tricks.
    Strike while the iron is hot.
    What goes around comes around.
    Better late than never, but better never late.
    A chain is only as strong as its weakest link.
    An apple a day keeps the doctor away.
    Still waters run deep.`),
  de: lines(`
    Der Apfel fällt nicht weit vom Stamm.
    Wer anderen eine Grube gräbt, fällt selbst hinein.
    Morgenstund hat Gold im Mund.
    Es ist nicht alles Gold, was glänzt.
    Übung macht den Meister.
    Viele Köche verderben den Brei.
    Wer zuletzt lacht, lacht am besten.
    Man soll den Tag nicht vor dem Abend loben.
    Ohne Fleiß kein Preis.
    Reden ist Silber, Schweigen ist Gold.
    Wenn zwei sich streiten, freut sich der Dritte.
    Was Hänschen nicht lernt, lernt Hans nimmermehr.
    Lügen haben kurze Beine.
    Andere Länder, andere Sitten.
    Einem geschenkten Gaul schaut man nicht ins Maul.
    Wie man in den Wald hineinruft, so schallt es heraus.
    Der frühe Vogel fängt den Wurm.
    Wer im Glashaus sitzt, soll nicht mit Steinen werfen.
    Aller guten Dinge sind drei.
    Besser spät als nie.
    Steter Tropfen höhlt den Stein.
    Eine Schwalbe macht noch keinen Sommer.
    Wo ein Wille ist, ist auch ein Weg.
    Was du heute kannst besorgen, das verschiebe nicht auf morgen.
    Kleinvieh macht auch Mist.
    Stille Wasser sind tief.
    Gut Ding will Weile haben.
    Der Ton macht die Musik.
    Kommt Zeit, kommt Rat.
    Wer nicht wagt, der nicht gewinnt.
    Es ist noch kein Meister vom Himmel gefallen.
    Ende gut, alles gut.`),
  es: lines(`
    A quien madruga, Dios le ayuda.
    Más vale pájaro en mano que ciento volando.
    No todo lo que brilla es oro.
    En boca cerrada no entran moscas.
    Ojos que no ven, corazón que no siente.
    Perro que ladra no muerde.
    Más vale tarde que nunca.
    Dime con quién andas y te diré quién eres.
    A caballo regalado no le mires el diente.
    Camarón que se duerme, se lo lleva la corriente.
    Cuando el gato no está, los ratones bailan.
    De tal palo, tal astilla.
    El que mucho abarca, poco aprieta.
    Quien mal anda, mal acaba.
    No hay mal que por bien no venga.
    Aunque la mona se vista de seda, mona se queda.
    El hábito no hace al monje.
    Cría cuervos y te sacarán los ojos.
    Al mal tiempo, buena cara.
    Donde hubo fuego, cenizas quedan.
    En casa de herrero, cuchillo de palo.
    Más vale prevenir que curar.
    No dejes para mañana lo que puedas hacer hoy.
    Ojo por ojo, diente por diente.
    Quien tiene un amigo, tiene un tesoro.
    Una imagen vale más que mil palabras.
    Una golondrina no hace verano.
    La práctica hace al maestro.
    Del dicho al hecho hay mucho trecho.
    Cada oveja con su pareja.
    Quien ríe el último, ríe mejor.
    Agua que no has de beber, déjala correr.`),
  fr: lines(`
    Petit à petit, l’oiseau fait son nid.
    Qui vole un œuf vole un bœuf.
    Mieux vaut tard que jamais.
    Tout ce qui brille n’est pas or.
    L’habit ne fait pas le moine.
    Après la pluie, le beau temps.
    Rien ne sert de courir, il faut partir à point.
    Quand le chat n’est pas là, les souris dansent.
    Pierre qui roule n’amasse pas mousse.
    Il ne faut pas vendre la peau de l’ours avant de l’avoir tué.
    Un tiens vaut mieux que deux tu l’auras.
    C’est en forgeant qu’on devient forgeron.
    Les bons comptes font les bons amis.
    La nuit porte conseil.
    Qui sème le vent récolte la tempête.
    Une hirondelle ne fait pas le printemps.
    Loin des yeux, loin du cœur.
    À cheval donné, on ne regarde pas les dents.
    Paris ne s’est pas fait en un jour.
    Il n’y a pas de fumée sans feu.
    Rira bien qui rira le dernier.
    Chose promise, chose due.
    Tel père, tel fils.
    L’appétit vient en mangeant.
    Les murs ont des oreilles.
    Qui ne tente rien n’a rien.
    Vouloir, c’est pouvoir.
    Il faut battre le fer pendant qu’il est chaud.
    Tous les chemins mènent à Rome.
    Chat échaudé craint l’eau froide.
    Les petits ruisseaux font les grandes rivières.
    Tout vient à point à qui sait attendre.`),
  it: lines(`
    Chi dorme non piglia pesci.
    Non è tutto oro quello che luccica.
    Chi va piano va sano e va lontano.
    L’abito non fa il monaco.
    Meglio tardi che mai.
    Quando il gatto non c’è, i topi ballano.
    A caval donato non si guarda in bocca.
    Il mattino ha l’oro in bocca.
    Chi trova un amico trova un tesoro.
    Tra il dire e il fare c’è di mezzo il mare.
    Una rondine non fa primavera.
    Meglio un uovo oggi che una gallina domani.
    Chi la fa l’aspetti.
    Can che abbaia non morde.
    Le bugie hanno le gambe corte.
    Roma non fu fatta in un giorno.
    Chi semina vento raccoglie tempesta.
    Tutto è bene quel che finisce bene.
    L’appetito vien mangiando.
    Ride bene chi ride ultimo.
    Lontano dagli occhi, lontano dal cuore.
    Chi non risica non rosica.
    Non dire gatto se non ce l’hai nel sacco.
    Tanto va la gatta al lardo che ci lascia lo zampino.
    La notte porta consiglio.
    Tutte le strade portano a Roma.
    Chi troppo vuole nulla stringe.
    Il lupo perde il pelo ma non il vizio.
    Batti il ferro finché è caldo.
    Sbagliando si impara.
    Non tutte le ciambelle riescono col buco.
    Tale padre, tale figlio.`),
  pt: lines(`
    Mais vale um pássaro na mão do que dois voando.
    Água mole em pedra dura, tanto bate até que fura.
    Quem ri por último ri melhor.
    Nem tudo que reluz é ouro.
    Antes tarde do que nunca.
    De grão em grão, a galinha enche o papo.
    Deus ajuda quem cedo madruga.
    Filho de peixe, peixinho é.
    Quem não arrisca não petisca.
    Em boca fechada não entra mosca.
    Cão que ladra não morde.
    A cavalo dado não se olham os dentes.
    Quem tem boca vai a Roma.
    O hábito não faz o monge.
    Quem semeia vento colhe tempestade.
    A pressa é inimiga da perfeição.
    Uma andorinha só não faz verão.
    Longe dos olhos, longe do coração.
    Quando um não quer, dois não brigam.
    Mentira tem perna curta.
    Quem espera sempre alcança.
    Depois da tempestade vem a bonança.
    Não deixe para amanhã o que pode fazer hoje.
    Casa de ferreiro, espeto de pau.
    Onde há fumaça, há fogo.
    Roma não se fez em um dia.
    As aparências enganam.
    Tudo está bem quando acaba bem.
    Em terra de cego, quem tem um olho é rei.
    Quem canta seus males espanta.
    Uma imagem vale mais que mil palavras.
    Diga-me com quem andas e te direi quem és.`),
};

/** Languages written in other scripts use the English proverbs. */
export const sayingsFor = (lang: Language): readonly string[] => SAYINGS[lang] ?? SAYINGS.en;
