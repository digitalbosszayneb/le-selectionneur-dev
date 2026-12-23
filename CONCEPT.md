# Concept — LE SÉLECTIONNEUR (version simple)

**En une phrase** : tu écris ton pays et ta raison dans le chat du live, tu passes devant le coach Dédé, il te dit SÉLECTIONNÉ ou RECALÉ, et ton pays marque des points si tu es pris.

## Ce que fait un spectateur
1. Il écrit son pays (ou son drapeau) et une raison courte : « Sénégal, je cours plus vite que mon ombre ».
2. Il entre dans la file : on voit son petit joueur, son pseudo et son drapeau.
3. Quand c'est son tour, sa **fiche** s'affiche (photo de profil, pseudo, pays, sa phrase). Nina l'annonce en une phrase. Dédé répond **à ce qu'il a écrit**.
4. Verdict avec gros tampon. Pris : il entre dans le tunnel. Recalé : il repart.

## Le but
- **Pour le spectateur** : être sélectionné, et faire gagner son pays. Chaque personne sélectionnée rapporte 10 points à son pays ; à la fin de la manche, le pays en tête gagne (c'est le tableau « Match 1 » du jeu complet).
- Dans l'aperçu de développement, ce tableau est **masqué sur demande** : le but n'y est donc plus visible. Une version légère (3 pays seulement) est proposée mais pas encore faite.
- **Pour toi (animatrice)** : un live où il se passe toujours quelque chose, sans rien gérer à la main (Dédé et Nina parlent seuls).

## Règles qui ne bougent pas
- Mêmes règles pour tous les pays, aucune exception.
- Les cadeaux, likes et abonnements ne donnent **aucun avantage** : ni file, ni verdict, ni victoire.
- On ne demande jamais de cadeau et on ne promet rien en échange.

## Cadeaux
- Quand TikTok signale un cadeau, une plaque « REÇUS CE SOIR » apparaît (nom du cadeau, nombre reçu, « merci pseudo ! ») et Nina remercie en citant le pseudo. C'est tout.
- Aucune plaque pour un cadeau qui n'est pas arrivé.

## Photo de profil
- Prise dans les données TikTok du commentaire (`profilePictureUrl`) et affichée dans la fiche. Si TikTok ne la donne pas ou si elle ne charge pas : avatar dessiné.
- Dans l'aperçu privé, les spectateurs sont fictifs : avatars dessinés. Le test avec une vraie photo reste à faire en vrai live.

## Les voix
- **Dédé** : phrases enregistrées (voix fabriquée en local, gratuite). Il ne peut pas dire un pseudo. Chaque réplique ne reprend que ce que la personne a écrit (sinon il répond à côté et la réplique est écartée).
- **Nina** : voix Piper, la seule voix française gratuite disponible. Elle peut dire n'importe quel pseudo. Prononciations corrigées : coach, live, crush, fit, vibe…
