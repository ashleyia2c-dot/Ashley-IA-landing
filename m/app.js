/* Ashley on the phone.
 *
 * The QR on the PC opens this page at its fixed address (Ashley's website)
 * with #r=<relay id>&k=<token>&s=<tunnel> in the fragment. The token is kept
 * on this phone and sent with every call to the PC; the page asks the PC for
 * the chat every couple of seconds (only the changes come back) and sends what
 * you write. When the PC's address changes (every time Ashley starts), the
 * website's relay tells the page the new one. Everything the companion knows
 * stays on the PC: the phone asks it to do things (switch companion, open a
 * story, a new chat, edit the character) and the PC does them.
 */
(function () {
  'use strict';

  // ── Texts (the PC's language once connected) ─────────────────────────
  const I18N = {
    en: {
      online: 'online', typing: 'typing…', reconnecting: 'reconnecting…', unreachable: 'PC not reachable',
      placeholder: 'Message {name}…', empty: 'Say something to {name}.', new_messages: 'New messages',
      today: 'Today', yesterday: 'Yesterday', picture: 'Picture (open it on the PC)',
      pair_title: 'Connect to your PC', pair_body: 'On your PC, open Ashley, press the 📱 Mobile button and point your phone’s camera at the code.',
      off_title: 'Phone access is off', off_body: 'Turn it on from the 📱 Mobile button in Ashley on your PC.',
      bad_title: 'This code no longer works', bad_body: 'It was changed on the PC. Scan the new code from the 📱 Mobile button.',
      down_title: 'Can’t reach your PC', down_body: 'Check that the PC is on, with Ashley open and the phone turned on in its 📱 Mobile button. It reconnects by itself as soon as it can.',
      down_banner: 'Can’t reach your PC. Is it on, with Ashley open? It reconnects by itself.',
      retry: 'Try again', err_reply: 'Couldn’t get a reply. Your message is back in the box.',
      err_busy: 'Wait for the reply to finish.', err_trial: 'The trial has ended. Open Ashley on your PC to unlock it.',
      err_access: 'Open Ashley on your PC to activate a license.', err_long: 'That message is too long.',
      err_network: 'No connection with your PC. Your message is back in the box.',
      memories: 'Memories', memories_empty: '{name} hasn’t saved anything about you yet.',
      mem_pins: 'Pinned', mem_pin_ph: 'Something to always remember…', mem_pin_add: 'Pin', mem_tastes: 'Likes', mem_facts: 'About you',
      forget: 'Disconnect this phone', forget_confirm: 'Disconnect this phone? You’ll need to scan the code again.',
      menu: 'Menu', send: 'Send',
      install: 'Install the app', install_ready: 'Ashley opens like an app: her own icon, full screen, without the browser’s bar.', install_btn: 'Install', install_ios: '1. Tap “Copy link”: the app connects with it (it’s your key, don’t share it).\n2. In Safari, tap Share and then “Add to Home Screen”.\n3. Open Ashley from her icon and paste the link.', install_other: 'Open the browser’s menu (⋮) and choose “Install app” or “Add to Home screen”. If the app asks you to connect, paste this link (it’s your key, don’t share it).', install_android: 'In Chrome: menu ⋮ → “Install app” (or “Add to Home screen” → “Install”). If it isn’t there, the page is open inside another app (the camera or Google): tap “Open in Chrome” and do it again. If Chrome asks you to connect, paste the link (copy it here first; it’s your key, don’t share it).', open_chrome: 'Open in Chrome', copy_link: 'Copy link', link_copied: 'Link copied', pair_app_body: 'Paste the link here: open Ashley in the browser with the code from your PC, then tap ⋮ → Install the app → Copy link.', paste_ph: 'Paste the link here', paste_btn: 'Connect', paste_bad: 'That isn’t an Ashley link. Copy it again from the browser.', leave_story_full: 'Leave the story', carry_on: '{name}, go on', err_old_pc: 'Your PC needs the latest Ashley for this.', send_picture: 'Send a picture', listen: 'Listen', listen_stop: 'Stop', copy: 'Copy', copied: 'Copied', pin: 'Pin', unpin: 'Unpin', pinned: 'Pinned to memory', unpinned: 'Unpinned',
      pins_full: 'The pins are full (20). Unpin one first.',
      edit: 'Edit', edit_title: 'Edit message', save: 'Save', cancel: 'Cancel', saved: 'Saved',
      redo: 'Redo', redoing: 'Writing another version…', rewind: 'Go back here',
      rewind_q: 'Go back to this message? The later ones leave the chat and what was learned from them is undone. Pins stay.',
      rewound: 'The conversation went back', undo: 'Undo',
      delete: 'Delete', delete_q: 'Delete this message?', deleted: 'Message deleted',
      leave_story: 'Leave', companions: 'Characters', stories: 'Role-play stories',
      normal_chat: 'Assistant', normal_chat_sub: 'The default mode: chat, memory and help on your PC', mode_story: 'Story', remote_title: 'Actions on your PC', remote_on: 'On: in Assistant mode, what you ask for (a video, an app, a page…) happens on your PC.', remote_need_actions: 'On, but ⚡ Actions is off on the PC.', remote_off: 'Off. You turn it on at the PC, in the 📱 Mobile window; it needs ⚡ Actions.', ready_scenes: 'Ready scenes',
      saved_stories: 'Your stories', no_stories: 'No saved stories yet.', scene_starting: 'Starting the scene…',
      new_chat: 'New chat', new_chat_q: 'Start a new chat? The current one is saved to a file, and {name}’s memory stays as it is.',
      new_chat_done: 'New chat started',
      profile: 'Character sheet', f_name: 'Name', f_story: 'Backstory', f_behavior: 'Personality and behaviour',
      f_relationship: 'Relationship with you', f_extra: 'Style notes', f_examples: 'Example dialogue',
      personality: 'Ashley’s style', personality_hint: 'How you’d like her to talk. Her core rules stay as they are.',
      you: 'You', you_persona: 'About you', you_persona_hint: 'What the companion should know about you (500 characters).',
      you_address: 'How should they call you?', you_address_hint: 'A name or how you’d like to be treated.',
      settings: 'Settings', set_memory: 'Long-term memory', set_memory_sub: 'Remembers things about you from one chat to the next.',
      set_scene_chat: 'Background by place', set_scene_chat_sub: 'The chat’s background follows where you are.',
      set_scene_stories: 'Background by place in stories', set_scene_stories_sub: 'On by default in role-play stories.',
      needs_vision: 'Your model can’t see pictures. Pick one with vision on the PC.', pic_failed: 'Couldn’t read that picture.',
      applying: 'One moment…', not_here: 'Not available here.', failed: 'That didn’t work. Try again.',
      version: 'Version',
      appearance: 'Chat appearance', expressions: 'Expressions', bg_saving: 'Saving the picture…',
      mood_pics: 'Pictures by mood', mood_pics_hint: 'Tap one to change it (the PC changes too) or to frame its little face.', adjust_face: 'Frame the little face', faces_title: 'Faces in the chat', faces_hint: 'Tap one to choose how it shows next to the messages.', crop_hint: 'Drag the circle to move it; use the slider to zoom out or in.', zoom: 'Zoom', reset_face: 'Back to automatic', in_chat: 'In the chat', snd_msg: 'Message sounds', snd_msg_sub: 'When you send, when the reply starts and when it’s done.', snd_ui: 'Button sounds', snd_ui_sub: 'A soft click on buttons and switches.', pick_image: 'Choose a picture', remove_image: 'Remove picture', img_too_large: 'That picture is too big.', img_not_image: 'I couldn’t read that picture.', sounds: 'Sounds', sounds_sub: 'When you send, when she replies and on buttons. Only on this phone.',
    },
    es: {
      online: 'en línea', typing: 'escribiendo…', reconnecting: 'reconectando…', unreachable: 'PC no disponible',
      placeholder: 'Escribe a {name}…', empty: 'Dile algo a {name}.', new_messages: 'Mensajes nuevos',
      today: 'Hoy', yesterday: 'Ayer', picture: 'Imagen (ábrela en el PC)',
      pair_title: 'Conecta con tu PC', pair_body: 'En tu PC, abre Ashley, pulsa el botón 📱 Móvil y apunta la cámara del móvil al código.',
      off_title: 'El móvil está apagado', off_body: 'Actívalo desde el botón 📱 Móvil de Ashley en tu PC.',
      bad_title: 'Este código ya no vale', bad_body: 'Se cambió en el PC. Escanea el código nuevo desde el botón 📱 Móvil.',
      down_title: 'No llego a tu PC', down_body: 'Comprueba que el PC está encendido, con Ashley abierta y el móvil activado en su botón 📱 Móvil. Se vuelve a conectar sola en cuanto pueda.',
      down_banner: 'No llego a tu PC. ¿Está encendido, con Ashley abierta? Se vuelve a conectar sola.',
      retry: 'Reintentar', err_reply: 'No pude responder. Tu mensaje ha vuelto a la caja.',
      err_busy: 'Espera a que termine la respuesta.', err_trial: 'La prueba terminó. Abre Ashley en tu PC para desbloquearla.',
      err_access: 'Abre Ashley en tu PC para activar una licencia.', err_long: 'Ese mensaje es demasiado largo.',
      err_network: 'Sin conexión con tu PC. Tu mensaje ha vuelto a la caja.',
      memories: 'Recuerdos', memories_empty: '{name} todavía no ha guardado nada de ti.',
      mem_pins: 'Fijados', mem_pin_ph: 'Algo que deba recordar siempre…', mem_pin_add: 'Fijar', mem_tastes: 'Gustos', mem_facts: 'Sobre ti',
      forget: 'Desconectar este móvil', forget_confirm: '¿Desconectar este móvil? Tendrás que volver a escanear el código.',
      menu: 'Menú', send: 'Enviar',
      install: 'Instalar la app', install_ready: 'Ashley se abre como una app: con su icono, a pantalla completa y sin la barra del navegador.', install_btn: 'Instalar', install_ios: '1. Toca «Copiar enlace»: la app se conecta con él (es tu llave, no lo compartas).\n2. En Safari, toca Compartir y luego «Añadir a pantalla de inicio».\n3. Abre Ashley desde su icono y pega el enlace.', install_other: 'Abre el menú del navegador (⋮) y elige «Instalar aplicación» o «Añadir a pantalla de inicio». Si la app te pide conectar, pega este enlace (es tu llave, no lo compartas).', install_android: 'En Chrome: menú ⋮ → «Instalar aplicación» (o «Añadir a pantalla de inicio» → «Instalar»). Si no te sale, la página está abierta dentro de otra app (la cámara o Google): toca «Abrir en Chrome» y repite. Si Chrome te pide conectar, pega el enlace (cópialo aquí antes; es tu llave, no lo compartas).', open_chrome: 'Abrir en Chrome', copy_link: 'Copiar enlace', link_copied: 'Enlace copiado', pair_app_body: 'Pega aquí el enlace: abre Ashley en el navegador con el código del PC y toca ⋮ → Instalar la app → Copiar enlace.', paste_ph: 'Pega aquí el enlace', paste_btn: 'Conectar', paste_bad: 'Ese enlace no es de Ashley. Cópialo otra vez desde el navegador.', leave_story_full: 'Salir de la historia', carry_on: '{name}, sigue', err_old_pc: 'Para esto hace falta la última versión de Ashley en el PC.', send_picture: 'Enviar una imagen', listen: 'Escuchar', listen_stop: 'Parar', copy: 'Copiar', copied: 'Copiado', pin: 'Fijar', unpin: 'Quitar fijado', pinned: 'Fijado en la memoria', unpinned: 'Ya no está fijado',
      pins_full: 'Los fijados están llenos (20). Quita uno antes.',
      edit: 'Editar', edit_title: 'Editar mensaje', save: 'Guardar', cancel: 'Cancelar', saved: 'Guardado',
      redo: 'Rehacer', redoing: 'Escribiendo otra versión…', rewind: 'Volver aquí',
      rewind_q: '¿Volver a este mensaje? Los posteriores salen del chat y se olvida lo aprendido en ellos. Los fijados se quedan.',
      rewound: 'La conversación volvió atrás', undo: 'Deshacer',
      delete: 'Eliminar', delete_q: '¿Eliminar este mensaje?', deleted: 'Mensaje eliminado',
      leave_story: 'Salir', companions: 'Personajes', stories: 'Historias de rol',
      normal_chat: 'Asistente', normal_chat_sub: 'El modo de siempre: charla, memoria y ayuda con tu PC', mode_story: 'Historia', remote_title: 'Acciones en tu PC', remote_on: 'Activado: en el modo Asistente, lo que pidas (un vídeo, una app, una web…) se hace en tu PC.', remote_need_actions: 'Activado, pero ⚡ Acciones está apagado en el PC.', remote_off: 'Desactivado. Se enciende en el PC, en la ventana 📱 Móvil, y necesita ⚡ Acciones.', ready_scenes: 'Escenas listas',
      saved_stories: 'Tus historias', no_stories: 'Aún no hay historias guardadas.', scene_starting: 'Empezando la escena…',
      new_chat: 'Nuevo chat', new_chat_q: '¿Empezar un chat nuevo? El actual se guarda en un archivo y la memoria de {name} se queda como está.',
      new_chat_done: 'Chat nuevo empezado',
      profile: 'Ficha del personaje', f_name: 'Nombre', f_story: 'Historia', f_behavior: 'Personalidad y forma de ser',
      f_relationship: 'Relación contigo', f_extra: 'Notas de estilo', f_examples: 'Ejemplos de diálogo',
      personality: 'Estilo de Ashley', personality_hint: 'Cómo quieres que hable. Sus reglas básicas no se tocan.',
      you: 'Tú', you_persona: 'Sobre ti', you_persona_hint: 'Lo que el companion debe saber de ti (500 caracteres).',
      you_address: '¿Cómo quieres que te llame?', you_address_hint: 'Un nombre o cómo quieres que te trate.',
      settings: 'Ajustes', set_memory: 'Memoria a largo plazo', set_memory_sub: 'Recuerda cosas de ti de un chat a otro.',
      set_scene_chat: 'Fondo según el lugar', set_scene_chat_sub: 'El fondo del chat sigue el sitio donde estáis.',
      set_scene_stories: 'Fondo según el lugar en historias', set_scene_stories_sub: 'Encendido de serie en las historias de rol.',
      needs_vision: 'Tu modelo no ve imágenes. Elige uno con visión en el PC.', pic_failed: 'No pude leer esa imagen.',
      applying: 'Un momento…', not_here: 'Aquí no está disponible.', failed: 'No se pudo. Prueba otra vez.',
      version: 'Versión',
      appearance: 'Apariencia del chat', expressions: 'Expresiones', bg_saving: 'Guardando la imagen…',
      mood_pics: 'Imágenes por humor', mood_pics_hint: 'Toca una para cambiarla (en el PC también) o para encuadrar su carita.', adjust_face: 'Encuadrar la carita', faces_title: 'Caritas en el chat', faces_hint: 'Toca una para elegir cómo se ve junto a los mensajes.', crop_hint: 'Arrastra el círculo para moverlo y usa la barra para alejar o acercar.', zoom: 'Zoom', reset_face: 'Volver al automático', in_chat: 'En el chat', snd_msg: 'Sonidos de los mensajes', snd_msg_sub: 'Al enviar, cuando empieza a responder y cuando termina.', snd_ui: 'Sonidos de los botones', snd_ui_sub: 'Un clic suave en botones e interruptores.', pick_image: 'Elegir imagen', remove_image: 'Quitar imagen', img_too_large: 'Esa imagen es demasiado grande.', img_not_image: 'No pude leer esa imagen.', sounds: 'Sonidos', sounds_sub: 'Al enviar, al responder y en los botones. Solo en este móvil.',
    },
    fr: {
      online: 'en ligne', typing: 'écrit…', reconnecting: 'reconnexion…', unreachable: 'PC injoignable',
      placeholder: 'Écris à {name}…', empty: 'Dis quelque chose à {name}.', new_messages: 'Nouveaux messages',
      today: 'Aujourd’hui', yesterday: 'Hier', picture: 'Image (ouvre-la sur le PC)',
      pair_title: 'Connecte-toi à ton PC', pair_body: 'Sur ton PC, ouvre Ashley, appuie sur le bouton 📱 Mobile et pointe l’appareil photo du téléphone vers le code.',
      off_title: 'Le téléphone est désactivé', off_body: 'Active-le depuis le bouton 📱 Mobile d’Ashley sur ton PC.',
      bad_title: 'Ce code ne marche plus', bad_body: 'Il a été changé sur le PC. Scanne le nouveau code depuis le bouton 📱 Mobile.',
      down_title: 'Impossible de joindre ton PC', down_body: 'Vérifie que le PC est allumé, avec Ashley ouverte et le téléphone activé dans son bouton 📱 Mobile. La connexion revient toute seule dès que possible.',
      down_banner: 'Impossible de joindre ton PC. Il est allumé, avec Ashley ouverte ? La connexion revient toute seule.',
      retry: 'Réessayer', err_reply: 'Pas de réponse. Ton message est revenu dans la zone de texte.',
      err_busy: 'Attends la fin de la réponse.', err_trial: 'L’essai est terminé. Ouvre Ashley sur ton PC pour la débloquer.',
      err_access: 'Ouvre Ashley sur ton PC pour activer une licence.', err_long: 'Ce message est trop long.',
      err_network: 'Pas de connexion avec ton PC. Ton message est revenu dans la zone de texte.',
      memories: 'Souvenirs', memories_empty: '{name} n’a encore rien gardé sur toi.',
      mem_pins: 'Épinglés', mem_pin_ph: 'À ne jamais oublier…', mem_pin_add: 'Épingler', mem_tastes: 'Goûts', mem_facts: 'Sur toi',
      forget: 'Déconnecter ce téléphone', forget_confirm: 'Déconnecter ce téléphone ? Il faudra rescanner le code.',
      menu: 'Menu', send: 'Envoyer',
      install: 'Installer l’appli', install_ready: 'Ashley s’ouvre comme une appli : avec son icône, en plein écran et sans la barre du navigateur.', install_btn: 'Installer', install_ios: '1. Touche « Copier le lien » : l’appli s’y connecte (c’est ta clé, ne le partage pas).\n2. Dans Safari, touche Partager puis « Sur l’écran d’accueil ».\n3. Ouvre Ashley depuis son icône et colle le lien.', install_other: 'Ouvre le menu du navigateur (⋮) et choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si l’appli te demande de te connecter, colle ce lien (c’est ta clé, ne le partage pas).', install_android: 'Dans Chrome : menu ⋮ → « Installer l’application » (ou « Ajouter à l’écran d’accueil » → « Installer »). Si ce n’est pas là, la page est ouverte dans une autre appli (l’appareil photo ou Google) : touche « Ouvrir dans Chrome » et recommence. Si Chrome te demande de te connecter, colle le lien (copie-le ici avant ; c’est ta clé, ne le partage pas).', open_chrome: 'Ouvrir dans Chrome', copy_link: 'Copier le lien', link_copied: 'Lien copié', pair_app_body: 'Colle le lien ici : ouvre Ashley dans le navigateur avec le code de ton PC, puis touche ⋮ → Installer l’appli → Copier le lien.', paste_ph: 'Colle le lien ici', paste_btn: 'Se connecter', paste_bad: 'Ce n’est pas un lien d’Ashley. Copie-le à nouveau depuis le navigateur.', leave_story_full: 'Quitter l’histoire', carry_on: '{name}, continue', err_old_pc: 'Il faut la dernière version d’Ashley sur le PC pour ça.', send_picture: 'Envoyer une image', listen: 'Écouter', listen_stop: 'Arrêter', copy: 'Copier', copied: 'Copié', pin: 'Épingler', unpin: 'Désépingler', pinned: 'Épinglé dans la mémoire', unpinned: 'Désépinglé',
      pins_full: 'Les épingles sont pleines (20). Retires-en une d’abord.',
      edit: 'Modifier', edit_title: 'Modifier le message', save: 'Enregistrer', cancel: 'Annuler', saved: 'Enregistré',
      redo: 'Refaire', redoing: 'Écriture d’une autre version…', rewind: 'Revenir ici',
      rewind_q: 'Revenir à ce message ? Les suivants quittent le chat et ce qui y a été appris est oublié. Les épingles restent.',
      rewound: 'La conversation est revenue en arrière', undo: 'Annuler',
      delete: 'Supprimer', delete_q: 'Supprimer ce message ?', deleted: 'Message supprimé',
      leave_story: 'Quitter', companions: 'Personnages', stories: 'Histoires de jeu de rôle',
      normal_chat: 'Assistant', normal_chat_sub: 'Le mode par défaut : discussion, mémoire et aide sur ton PC', mode_story: 'Histoire', remote_title: 'Actions sur ton PC', remote_on: 'Activé : en mode Assistant, ce que tu demandes (une vidéo, une appli, une page…) se fait sur ton PC.', remote_need_actions: 'Activé, mais ⚡ Actions est coupé sur le PC.', remote_off: 'Désactivé. Ça s’active sur le PC, dans la fenêtre 📱 Mobile, avec ⚡ Actions.', ready_scenes: 'Scènes prêtes',
      saved_stories: 'Tes histoires', no_stories: 'Pas encore d’histoire enregistrée.', scene_starting: 'La scène commence…',
      new_chat: 'Nouveau chat', new_chat_q: 'Commencer un nouveau chat ? L’actuel est gardé dans un fichier et la mémoire de {name} reste telle quelle.',
      new_chat_done: 'Nouveau chat commencé',
      profile: 'Fiche du personnage', f_name: 'Nom', f_story: 'Histoire', f_behavior: 'Personnalité et comportement',
      f_relationship: 'Relation avec toi', f_extra: 'Notes de style', f_examples: 'Exemples de dialogue',
      personality: 'Le style d’Ashley', personality_hint: 'Comment tu veux qu’elle parle. Ses règles de base ne changent pas.',
      you: 'Toi', you_persona: 'À propos de toi', you_persona_hint: 'Ce que le compagnon doit savoir sur toi (500 caractères).',
      you_address: 'Comment veux-tu qu’on t’appelle ?', you_address_hint: 'Un prénom ou la façon dont tu veux être traité.',
      settings: 'Réglages', set_memory: 'Mémoire à long terme', set_memory_sub: 'Se souvient de toi d’un chat à l’autre.',
      set_scene_chat: 'Fond selon le lieu', set_scene_chat_sub: 'Le fond du chat suit l’endroit où vous êtes.',
      set_scene_stories: 'Fond selon le lieu dans les histoires', set_scene_stories_sub: 'Activé par défaut dans les histoires.',
      needs_vision: 'Ton modèle ne voit pas les images. Choisis-en un avec vision sur le PC.', pic_failed: 'Impossible de lire cette image.',
      applying: 'Un instant…', not_here: 'Pas disponible ici.', failed: 'Ça n’a pas marché. Réessaie.',
      version: 'Version',
      appearance: 'Apparence du chat', expressions: 'Expressions', bg_saving: 'Enregistrement de l’image…',
      mood_pics: 'Images par humeur', mood_pics_hint: 'Touche-en une pour la changer (sur le PC aussi) ou cadrer son petit visage.', adjust_face: 'Cadrer le petit visage', faces_title: 'Visages dans le chat', faces_hint: 'Touche-en un pour choisir comment il apparaît à côté des messages.', crop_hint: 'Fais glisser le cercle pour le déplacer et utilise la barre pour dézoomer ou zoomer.', zoom: 'Zoom', reset_face: 'Revenir à l’automatique', in_chat: 'Dans le chat', snd_msg: 'Sons des messages', snd_msg_sub: 'À l’envoi, quand la réponse commence et quand elle est finie.', snd_ui: 'Sons des boutons', snd_ui_sub: 'Un clic doux sur les boutons et interrupteurs.', pick_image: 'Choisir une image', remove_image: 'Retirer l’image', img_too_large: 'Cette image est trop lourde.', img_not_image: 'Je n’ai pas pu lire cette image.', sounds: 'Sons', sounds_sub: 'À l’envoi, aux réponses et sur les boutons. Seulement sur ce téléphone.',
    },
    ja: {
      online: 'オンライン', typing: '入力中…', reconnecting: '再接続中…', unreachable: 'PCに接続できません',
      placeholder: '{name}にメッセージ…', empty: '{name}に話しかけてみよう。', new_messages: '新しいメッセージ',
      today: '今日', yesterday: '昨日', picture: '画像（PCで開いてください）',
      pair_title: 'PCに接続', pair_body: 'PCでAshleyを開き、📱 モバイルボタンを押して、スマホのカメラをコードに向けてください。',
      off_title: 'スマホ接続はオフです', off_body: 'PCのAshleyの📱 モバイルボタンからオンにしてください。',
      bad_title: 'このコードはもう使えません', bad_body: 'PCで変更されました。📱 モバイルボタンから新しいコードを読み取ってください。',
      down_title: 'PCに接続できません', down_body: 'PCの電源が入っていて、Ashleyが開いていて、📱 モバイルボタンでスマホがオンになっているか確認してください。接続できるようになれば自動でつながります。',
      down_banner: 'PCに接続できません。電源が入っていて、Ashleyは開いていますか？自動でつながり直します。',
      retry: 'もう一度試す', err_reply: '返事を取得できませんでした。メッセージは入力欄に戻しました。',
      err_busy: '返事が終わるまで待ってください。', err_trial: 'トライアルが終了しました。PCでAshleyを開いて解除してください。',
      err_access: 'PCでAshleyを開いてライセンスを有効にしてください。', err_long: 'メッセージが長すぎます。',
      err_network: 'PCと接続できません。メッセージは入力欄に戻しました。',
      memories: '思い出', memories_empty: '{name}はまだあなたについて何も覚えていません。',
      mem_pins: 'ピン留め', mem_pin_ph: 'ずっと覚えていてほしいこと…', mem_pin_add: 'ピン留め', mem_tastes: '好きなもの', mem_facts: 'あなたについて',
      forget: 'このスマホの接続を切る', forget_confirm: 'このスマホの接続を切りますか？もう一度コードを読み取る必要があります。',
      menu: 'メニュー', send: '送信',
      install: 'アプリをインストール', install_ready: 'Ashleyがアプリのように開きます。専用のアイコンで、全画面、ブラウザのバーなし。', install_btn: 'インストール', install_ios: '1.「リンクをコピー」をタップ。アプリはこのリンクで接続します（あなたの鍵なので共有しないでください）。\n2. Safariで共有をタップし、「ホーム画面に追加」を選びます。\n3. アイコンからAshleyを開き、リンクを貼り付けます。', install_other: 'ブラウザのメニュー（⋮）を開き、「アプリをインストール」または「ホーム画面に追加」を選んでください。アプリで接続を求められたら、このリンクを貼り付けます（あなたの鍵なので共有しないでください）。', install_android: 'Chromeで：メニュー ⋮ →「アプリをインストール」（または「ホーム画面に追加」→「インストール」）。見当たらない場合は、ページが別のアプリ（カメラやGoogle）の中で開いています。「Chromeで開く」をタップして、もう一度やってください。Chromeで接続を求められたら、リンクを貼り付けます（先にここでコピーしてください。あなたの鍵なので共有しないでください）。', open_chrome: 'Chromeで開く', copy_link: 'リンクをコピー', link_copied: 'リンクをコピーしました', pair_app_body: 'ここにリンクを貼り付けてください。ブラウザでPCのコードからAshleyを開き、⋮ → アプリをインストール → リンクをコピー をタップします。', paste_ph: 'ここにリンクを貼り付け', paste_btn: '接続', paste_bad: 'Ashleyのリンクではありません。ブラウザからもう一度コピーしてください。', leave_story_full: 'ストーリーを終了', carry_on: '{name}、続けて', err_old_pc: 'これにはPCのAshleyを最新版にする必要があります。', send_picture: '画像を送る', listen: '読み上げ', listen_stop: '停止', copy: 'コピー', copied: 'コピーしました', pin: 'ピン留め', unpin: 'ピンを外す', pinned: '記憶にピン留めしました', unpinned: 'ピンを外しました',
      pins_full: 'ピン留めがいっぱいです（20件）。先にどれかを外してください。',
      edit: '編集', edit_title: 'メッセージを編集', save: '保存', cancel: 'キャンセル', saved: '保存しました',
      redo: 'やり直す', redoing: '別のバージョンを書いています…', rewind: 'ここまで戻る',
      rewind_q: 'このメッセージまで戻りますか？それ以降のメッセージはチャットから消え、そこで覚えたことも忘れます。ピン留めは残ります。',
      rewound: '会話を戻しました', undo: '元に戻す',
      delete: '削除', delete_q: 'このメッセージを削除しますか？', deleted: 'メッセージを削除しました',
      leave_story: '終了', companions: 'キャラクター', stories: 'ロールプレイ',
      normal_chat: 'アシスタント', normal_chat_sub: '基本のモード：会話、記憶、PCのお手伝い', mode_story: 'ストーリー', remote_title: 'PCでのアクション', remote_on: 'オン：アシスタントモードで頼んだこと（動画、アプリ、ページ…）がPCで行われます。', remote_need_actions: 'オンですが、PCの⚡アクションがオフです。', remote_off: 'オフ。PCの📱モバイルの画面でオンにできます（⚡アクションが必要）。', ready_scenes: '用意されたシーン',
      saved_stories: 'あなたのストーリー', no_stories: '保存されたストーリーはまだありません。', scene_starting: 'シーンを始めています…',
      new_chat: '新しいチャット', new_chat_q: '新しいチャットを始めますか？今のチャットはファイルに保存され、{name}の記憶はそのまま残ります。',
      new_chat_done: '新しいチャットを始めました',
      profile: 'キャラクターシート', f_name: '名前', f_story: '経歴', f_behavior: '性格とふるまい',
      f_relationship: 'あなたとの関係', f_extra: 'スタイルのメモ', f_examples: '会話の例',
      personality: 'Ashleyのスタイル', personality_hint: 'どう話してほしいか。基本のルールは変わりません。',
      you: 'あなた', you_persona: 'あなたについて', you_persona_hint: 'コンパニオンに知っておいてほしいこと（500文字）。',
      you_address: 'なんと呼んでほしいですか？', you_address_hint: '名前や、どう接してほしいか。',
      settings: '設定', set_memory: '長期記憶', set_memory_sub: 'チャットをまたいであなたのことを覚えます。',
      set_scene_chat: '場所に合わせた背景', set_scene_chat_sub: 'チャットの背景がいる場所に合わせて変わります。',
      set_scene_stories: 'ストーリーで場所に合わせた背景', set_scene_stories_sub: 'ロールプレイではデフォルトでオン。',
      needs_vision: 'このモデルは画像を見られません。PCで画像対応のモデルを選んでください。', pic_failed: 'その画像を読み込めませんでした。',
      applying: '少々お待ちください…', not_here: 'ここでは使えません。', failed: 'うまくいきませんでした。もう一度試してください。',
      version: 'バージョン',
      appearance: 'チャットの見た目', expressions: '表情', bg_saving: '画像を保存しています…',
      mood_pics: '気分ごとの画像', mood_pics_hint: 'タップして変更（PCにも反映）したり、小さな顔の位置を調整できます。', adjust_face: '小さな顔を調整', faces_title: 'チャットの顔', faces_hint: 'タップすると、メッセージの横での見え方を選べます。', crop_hint: '円をドラッグして動かし、スライダーで縮小・拡大します。', zoom: 'ズーム', reset_face: '自動に戻す', in_chat: 'チャットでは', snd_msg: 'メッセージの音', snd_msg_sub: '送信時、返事が始まる時と終わった時。', snd_ui: 'ボタンの音', snd_ui_sub: 'ボタンやスイッチの小さなクリック音。', pick_image: '画像を選ぶ', remove_image: '画像を外す', img_too_large: 'その画像は大きすぎます。', img_not_image: 'その画像を読み込めませんでした。', sounds: 'サウンド', sounds_sub: '送信、返事、ボタンの音。このスマホだけの設定です。',
    },
    de: {
      online: 'online', typing: 'schreibt…', reconnecting: 'verbinde neu…', unreachable: 'PC nicht erreichbar',
      placeholder: 'Nachricht an {name}…', empty: 'Sag {name} etwas.', new_messages: 'Neue Nachrichten',
      today: 'Heute', yesterday: 'Gestern', picture: 'Bild (am PC öffnen)',
      pair_title: 'Mit deinem PC verbinden', pair_body: 'Öffne Ashley am PC, drück den Button 📱 Mobil und richte die Handykamera auf den Code.',
      off_title: 'Handyzugang ist aus', off_body: 'Schalte ihn über den Button 📱 Mobil in Ashley am PC ein.',
      bad_title: 'Dieser Code gilt nicht mehr', bad_body: 'Er wurde am PC geändert. Scanne den neuen Code über den Button 📱 Mobil.',
      down_title: 'PC nicht erreichbar', down_body: 'Prüfe, ob der PC an ist, Ashley offen ist und das Handy über den Button 📱 Mobil eingeschaltet ist. Sobald es geht, verbindet es sich von selbst neu.',
      down_banner: 'PC nicht erreichbar. Ist er an und Ashley offen? Es verbindet sich von selbst neu.',
      retry: 'Erneut versuchen', err_reply: 'Keine Antwort bekommen. Deine Nachricht ist wieder im Feld.',
      err_busy: 'Warte, bis die Antwort fertig ist.', err_trial: 'Die Testphase ist vorbei. Öffne Ashley am PC, um sie freizuschalten.',
      err_access: 'Öffne Ashley am PC, um eine Lizenz zu aktivieren.', err_long: 'Diese Nachricht ist zu lang.',
      err_network: 'Keine Verbindung zum PC. Deine Nachricht ist wieder im Feld.',
      memories: 'Erinnerungen', memories_empty: '{name} hat sich noch nichts über dich gemerkt.',
      mem_pins: 'Angeheftet', mem_pin_ph: 'Was nie vergessen werden soll…', mem_pin_add: 'Anheften', mem_tastes: 'Vorlieben', mem_facts: 'Über dich',
      forget: 'Dieses Handy trennen', forget_confirm: 'Dieses Handy trennen? Du musst den Code dann neu scannen.',
      menu: 'Menü', send: 'Senden',
      install: 'App installieren', install_ready: 'Ashley öffnet sich wie eine App: mit eigenem Symbol, im Vollbild und ohne die Leiste des Browsers.', install_btn: 'Installieren', install_ios: '1. Tippe auf „Link kopieren“: Damit verbindet sich die App (das ist dein Schlüssel, teile ihn nicht).\n2. Tippe in Safari auf Teilen und dann auf „Zum Home-Bildschirm“.\n3. Öffne Ashley über ihr Symbol und füge den Link ein.', install_other: 'Öffne das Menü des Browsers (⋮) und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“. Fragt die App nach einer Verbindung, füge diesen Link ein (das ist dein Schlüssel, teile ihn nicht).', install_android: 'In Chrome: Menü ⋮ → „App installieren“ (oder „Zum Startbildschirm hinzufügen“ → „Installieren“). Fehlt das, ist die Seite in einer anderen App geöffnet (Kamera oder Google): Tippe auf „In Chrome öffnen“ und mach es dort noch einmal. Fragt Chrome nach einer Verbindung, füge den Link ein (kopiere ihn vorher hier; das ist dein Schlüssel, teile ihn nicht).', open_chrome: 'In Chrome öffnen', copy_link: 'Link kopieren', link_copied: 'Link kopiert', pair_app_body: 'Füge hier den Link ein: Öffne Ashley im Browser mit dem Code von deinem PC und tippe auf ⋮ → App installieren → Link kopieren.', paste_ph: 'Link hier einfügen', paste_btn: 'Verbinden', paste_bad: 'Das ist kein Ashley-Link. Kopiere ihn noch einmal im Browser.', leave_story_full: 'Geschichte verlassen', carry_on: '{name}, mach weiter', err_old_pc: 'Dafür braucht dein PC die neueste Version von Ashley.', send_picture: 'Bild senden', listen: 'Anhören', listen_stop: 'Stopp', copy: 'Kopieren', copied: 'Kopiert', pin: 'Anheften', unpin: 'Lösen', pinned: 'Im Gedächtnis angeheftet', unpinned: 'Nicht mehr angeheftet',
      pins_full: 'Die Anheftungen sind voll (20). Löse zuerst eine.',
      edit: 'Bearbeiten', edit_title: 'Nachricht bearbeiten', save: 'Speichern', cancel: 'Abbrechen', saved: 'Gespeichert',
      redo: 'Neu schreiben', redoing: 'Eine andere Version wird geschrieben…', rewind: 'Hierher zurück',
      rewind_q: 'Zu dieser Nachricht zurück? Die späteren verlassen den Chat und was daraus gelernt wurde, wird vergessen. Angeheftetes bleibt.',
      rewound: 'Das Gespräch wurde zurückgesetzt', undo: 'Rückgängig',
      delete: 'Löschen', delete_q: 'Diese Nachricht löschen?', deleted: 'Nachricht gelöscht',
      leave_story: 'Verlassen', companions: 'Charaktere', stories: 'Rollenspiel-Geschichten',
      normal_chat: 'Assistenz', normal_chat_sub: 'Der Standardmodus: Gespräch, Gedächtnis und Hilfe am PC', mode_story: 'Geschichte', remote_title: 'Aktionen auf deinem PC', remote_on: 'An: Im Assistenz-Modus passiert, worum du bittest (ein Video, eine App, eine Seite…), auf deinem PC.', remote_need_actions: 'An, aber ⚡ Aktionen ist am PC aus.', remote_off: 'Aus. Du schaltest es am PC im 📱-Mobil-Fenster ein; es braucht ⚡ Aktionen.', ready_scenes: 'Fertige Szenen',
      saved_stories: 'Deine Geschichten', no_stories: 'Noch keine gespeicherten Geschichten.', scene_starting: 'Die Szene beginnt…',
      new_chat: 'Neuer Chat', new_chat_q: 'Einen neuen Chat beginnen? Der aktuelle wird in einer Datei gespeichert, das Gedächtnis von {name} bleibt, wie es ist.',
      new_chat_done: 'Neuer Chat begonnen',
      profile: 'Charakterbogen', f_name: 'Name', f_story: 'Hintergrund', f_behavior: 'Persönlichkeit und Verhalten',
      f_relationship: 'Beziehung zu dir', f_extra: 'Stil-Notizen', f_examples: 'Beispieldialog',
      personality: 'Ashleys Stil', personality_hint: 'Wie sie sprechen soll. Ihre Grundregeln bleiben, wie sie sind.',
      you: 'Du', you_persona: 'Über dich', you_persona_hint: 'Was der Companion über dich wissen soll (500 Zeichen).',
      you_address: 'Wie soll man dich nennen?', you_address_hint: 'Ein Name oder wie du behandelt werden möchtest.',
      settings: 'Einstellungen', set_memory: 'Langzeitgedächtnis', set_memory_sub: 'Merkt sich Dinge über dich von Chat zu Chat.',
      set_scene_chat: 'Hintergrund nach Ort', set_scene_chat_sub: 'Der Hintergrund folgt dem Ort, an dem ihr seid.',
      set_scene_stories: 'Hintergrund nach Ort in Geschichten', set_scene_stories_sub: 'In Rollenspiel-Geschichten standardmäßig an.',
      needs_vision: 'Dein Modell sieht keine Bilder. Wähle am PC eines mit Bildverständnis.', pic_failed: 'Das Bild konnte nicht gelesen werden.',
      applying: 'Einen Moment…', not_here: 'Hier nicht verfügbar.', failed: 'Das hat nicht geklappt. Versuch es noch einmal.',
      version: 'Version',
      appearance: 'Chat-Aussehen', expressions: 'Gesichtsausdrücke', bg_saving: 'Bild wird gespeichert…',
      mood_pics: 'Bilder nach Stimmung', mood_pics_hint: 'Tipp auf eines, um es zu ändern (auch am PC) oder sein kleines Gesicht auszurichten.', adjust_face: 'Kleines Gesicht ausrichten', faces_title: 'Gesichter im Chat', faces_hint: 'Tipp auf eines, um festzulegen, wie es neben den Nachrichten aussieht.', crop_hint: 'Zieh den Kreis, um ihn zu verschieben; mit dem Regler zoomst du heraus oder hinein.', zoom: 'Zoom', reset_face: 'Zurück zu automatisch', in_chat: 'Im Chat', snd_msg: 'Nachrichtentöne', snd_msg_sub: 'Beim Senden, wenn die Antwort beginnt und wenn sie fertig ist.', snd_ui: 'Knopftöne', snd_ui_sub: 'Ein leiser Klick auf Knöpfen und Schaltern.', pick_image: 'Bild auswählen', remove_image: 'Bild entfernen', img_too_large: 'Das Bild ist zu groß.', img_not_image: 'Ich konnte das Bild nicht lesen.', sounds: 'Töne', sounds_sub: 'Beim Senden, bei Antworten und auf Knöpfen. Nur auf diesem Handy.',
    },
    ru: {
      online: 'в сети', typing: 'печатает…', reconnecting: 'переподключение…', unreachable: 'ПК недоступен',
      placeholder: 'Сообщение для {name}…', empty: 'Скажи что-нибудь {name}.', new_messages: 'Новые сообщения',
      today: 'Сегодня', yesterday: 'Вчера', picture: 'Изображение (открой на ПК)',
      pair_title: 'Подключись к ПК', pair_body: 'На ПК открой Ashley, нажми кнопку 📱 Мобиль и наведи камеру телефона на код.',
      off_title: 'Доступ с телефона выключен', off_body: 'Включи его кнопкой 📱 Мобиль в Ashley на ПК.',
      bad_title: 'Этот код больше не работает', bad_body: 'Его сменили на ПК. Отсканируй новый код с кнопки 📱 Мобиль.',
      down_title: 'Не могу достучаться до ПК', down_body: 'Проверь, что ПК включён, Ashley открыта и телефон включён кнопкой 📱 Мобиль. Соединение восстановится само, как только сможет.',
      down_banner: 'Не могу достучаться до ПК. Он включён, Ashley открыта? Соединение восстановится само.',
      retry: 'Повторить', err_reply: 'Не удалось получить ответ. Твоё сообщение вернулось в поле.',
      err_busy: 'Подожди, пока ответ закончится.', err_trial: 'Пробный период закончился. Открой Ashley на ПК, чтобы разблокировать.',
      err_access: 'Открой Ashley на ПК, чтобы активировать лицензию.', err_long: 'Сообщение слишком длинное.',
      err_network: 'Нет связи с ПК. Твоё сообщение вернулось в поле.',
      memories: 'Воспоминания', memories_empty: '{name} пока ничего о тебе не запомнила.',
      mem_pins: 'Закреплённое', mem_pin_ph: 'Что стоит помнить всегда…', mem_pin_add: 'Закрепить', mem_tastes: 'Вкусы', mem_facts: 'О тебе',
      forget: 'Отключить этот телефон', forget_confirm: 'Отключить этот телефон? Код придётся сканировать заново.',
      menu: 'Меню', send: 'Отправить',
      install: 'Установить приложение', install_ready: 'Ashley откроется как приложение: со своим значком, на весь экран и без строки браузера.', install_btn: 'Установить', install_ios: '1. Нажми «Скопировать ссылку»: по ней приложение подключится (это твой ключ, никому его не давай).\n2. В Safari нажми «Поделиться», затем «На экран „Домой“».\n3. Открой Ashley по значку и вставь ссылку.', install_other: 'Открой меню браузера (⋮) и выбери «Установить приложение» или «Добавить на главный экран». Если приложение попросит подключиться, вставь эту ссылку (это твой ключ, никому его не давай).', install_android: 'В Chrome: меню ⋮ → «Установить приложение» (или «Добавить на главный экран» → «Установить»). Если такого пункта нет, страница открыта внутри другого приложения (камеры или Google): нажми «Открыть в Chrome» и повтори. Если Chrome попросит подключиться, вставь ссылку (сначала скопируй её здесь; это твой ключ, никому его не давай).', open_chrome: 'Открыть в Chrome', copy_link: 'Скопировать ссылку', link_copied: 'Ссылка скопирована', pair_app_body: 'Вставь сюда ссылку: открой Ashley в браузере по коду с ПК и нажми ⋮ → Установить приложение → Скопировать ссылку.', paste_ph: 'Вставь ссылку сюда', paste_btn: 'Подключить', paste_bad: 'Это не ссылка Ashley. Скопируй её ещё раз в браузере.', leave_story_full: 'Выйти из истории', carry_on: '{name}, продолжай', err_old_pc: 'Для этого на ПК нужна последняя версия Ashley.', send_picture: 'Отправить изображение', listen: 'Озвучить', listen_stop: 'Стоп', copy: 'Копировать', copied: 'Скопировано', pin: 'Закрепить', unpin: 'Открепить', pinned: 'Закреплено в памяти', unpinned: 'Откреплено',
      pins_full: 'Закрепов уже 20. Сначала открепи один.',
      edit: 'Изменить', edit_title: 'Изменить сообщение', save: 'Сохранить', cancel: 'Отмена', saved: 'Сохранено',
      redo: 'Переписать', redoing: 'Пишу другой вариант…', rewind: 'Вернуться сюда',
      rewind_q: 'Вернуться к этому сообщению? Более поздние уйдут из чата, а то, что из них узнано, забудется. Закрепы останутся.',
      rewound: 'Разговор вернулся назад', undo: 'Отменить',
      delete: 'Удалить', delete_q: 'Удалить это сообщение?', deleted: 'Сообщение удалено',
      leave_story: 'Выйти', companions: 'Персонажи', stories: 'Ролевые истории',
      normal_chat: 'Ассистент', normal_chat_sub: 'Основной режим: разговор, память и помощь с ПК', mode_story: 'История', remote_title: 'Действия на ПК', remote_on: 'Включено: в режиме Ассистента то, что ты просишь (видео, приложение, страница…), делается на ПК.', remote_need_actions: 'Включено, но на ПК выключены ⚡ Действия.', remote_off: 'Выключено. Включается на ПК в окне 📱 Телефон; нужны ⚡ Действия.', ready_scenes: 'Готовые сцены',
      saved_stories: 'Твои истории', no_stories: 'Сохранённых историй пока нет.', scene_starting: 'Начинаю сцену…',
      new_chat: 'Новый чат', new_chat_q: 'Начать новый чат? Текущий сохранится в файл, а память {name} останется как есть.',
      new_chat_done: 'Новый чат начат',
      profile: 'Анкета персонажа', f_name: 'Имя', f_story: 'Предыстория', f_behavior: 'Характер и поведение',
      f_relationship: 'Отношения с тобой', f_extra: 'Заметки о стиле', f_examples: 'Примеры диалога',
      personality: 'Стиль Ashley', personality_hint: 'Как ты хочешь, чтобы она говорила. Её основные правила не меняются.',
      you: 'Ты', you_persona: 'О тебе', you_persona_hint: 'Что компаньон должен знать о тебе (500 символов).',
      you_address: 'Как тебя называть?', you_address_hint: 'Имя или то, как к тебе обращаться.',
      settings: 'Настройки', set_memory: 'Долгосрочная память', set_memory_sub: 'Помнит о тебе от одного чата к другому.',
      set_scene_chat: 'Фон по месту', set_scene_chat_sub: 'Фон чата следует за тем, где вы находитесь.',
      set_scene_stories: 'Фон по месту в историях', set_scene_stories_sub: 'В ролевых историях включён по умолчанию.',
      needs_vision: 'Твоя модель не видит изображения. Выбери на ПК модель со зрением.', pic_failed: 'Не удалось прочитать это изображение.',
      applying: 'Секунду…', not_here: 'Здесь недоступно.', failed: 'Не получилось. Попробуй ещё раз.',
      version: 'Версия',
      appearance: 'Внешний вид чата', expressions: 'Выражения', bg_saving: 'Сохраняю картинку…',
      mood_pics: 'Картинки по настроению', mood_pics_hint: 'Нажми, чтобы сменить картинку (на ПК тоже) или подогнать мини-лицо.', adjust_face: 'Подогнать мини-лицо', faces_title: 'Лица в чате', faces_hint: 'Нажми, чтобы выбрать, как оно выглядит рядом с сообщениями.', crop_hint: 'Перетащи круг, чтобы сдвинуть его, а ползунком отдаляй или приближай.', zoom: 'Масштаб', reset_face: 'Вернуть как было', in_chat: 'В чате', snd_msg: 'Звуки сообщений', snd_msg_sub: 'При отправке, когда начинается ответ и когда он готов.', snd_ui: 'Звуки кнопок', snd_ui_sub: 'Мягкий щелчок на кнопках и переключателях.', pick_image: 'Выбрать картинку', remove_image: 'Убрать картинку', img_too_large: 'Картинка слишком большая.', img_not_image: 'Не получилось прочитать картинку.', sounds: 'Звуки', sounds_sub: 'Отправка, ответы и кнопки. Только на этом телефоне.',
    },
    ko: {
      online: '온라인', typing: '입력 중…', reconnecting: '다시 연결 중…', unreachable: 'PC에 연결할 수 없음',
      placeholder: '{name}에게 메시지…', empty: '{name}에게 말을 걸어 봐.', new_messages: '새 메시지',
      today: '오늘', yesterday: '어제', picture: '이미지 (PC에서 열어 줘)',
      pair_title: 'PC에 연결하기', pair_body: 'PC에서 Ashley를 열고 📱 모바일 버튼을 누른 다음, 휴대폰 카메라를 코드에 비춰.',
      off_title: '휴대폰 연결이 꺼져 있어', off_body: 'PC의 Ashley에서 📱 모바일 버튼으로 켜 줘.',
      bad_title: '이 코드는 더 이상 안 돼', bad_body: 'PC에서 바뀌었어. 📱 모바일 버튼에서 새 코드를 스캔해 줘.',
      down_title: 'PC에 연결할 수 없어', down_body: 'PC가 켜져 있고 Ashley가 열려 있으며 📱 모바일 버튼에서 휴대폰이 켜져 있는지 확인해 줘. 되는 대로 알아서 다시 연결돼.',
      down_banner: 'PC에 연결할 수 없어. 켜져 있고 Ashley가 열려 있어? 알아서 다시 연결돼.',
      retry: '다시 시도', err_reply: '답을 받지 못했어. 메시지는 입력창으로 돌려놨어.',
      err_busy: '답이 끝날 때까지 기다려 줘.', err_trial: '체험이 끝났어. PC에서 Ashley를 열어 잠금을 풀어 줘.',
      err_access: 'PC에서 Ashley를 열어 라이선스를 활성화해 줘.', err_long: '메시지가 너무 길어.',
      err_network: 'PC와 연결이 안 돼. 메시지는 입력창으로 돌려놨어.',
      memories: '추억', memories_empty: '{name}은(는) 아직 너에 대해 저장한 게 없어.',
      mem_pins: '고정', mem_pin_ph: '늘 기억했으면 하는 것…', mem_pin_add: '고정', mem_tastes: '좋아하는 것', mem_facts: '너에 대해',
      forget: '이 휴대폰 연결 끊기', forget_confirm: '이 휴대폰 연결을 끊을까? 코드를 다시 스캔해야 해.',
      menu: '메뉴', send: '보내기',
      install: '앱 설치', install_ready: 'Ashley가 앱처럼 열려. 자기 아이콘으로, 전체 화면에, 브라우저 주소창 없이.', install_btn: '설치', install_ios: '1. “링크 복사”를 눌러. 앱은 이 링크로 연결돼 (네 열쇠니까 아무한테도 주지 마).\n2. Safari에서 공유를 누르고 “홈 화면에 추가”를 골라.\n3. 아이콘으로 Ashley를 열고 링크를 붙여 넣어.', install_other: '브라우저 메뉴(⋮)를 열고 “앱 설치” 또는 “홈 화면에 추가”를 골라. 앱이 연결하라고 하면 이 링크를 붙여 넣어 (네 열쇠니까 아무한테도 주지 마).', install_android: 'Chrome에서: 메뉴 ⋮ → “앱 설치” (또는 “홈 화면에 추가” → “설치”). 안 보이면 페이지가 다른 앱(카메라나 Google) 안에서 열린 거야. “Chrome에서 열기”를 누르고 다시 해 봐. Chrome에서 연결하라고 하면 링크를 붙여 넣어 (먼저 여기서 복사해 둬. 네 열쇠니까 아무한테도 주지 마).', open_chrome: 'Chrome에서 열기', copy_link: '링크 복사', link_copied: '링크를 복사했어', pair_app_body: '여기에 링크를 붙여 넣어. 브라우저에서 PC의 코드로 Ashley를 열고 ⋮ → 앱 설치 → 링크 복사를 눌러.', paste_ph: '여기에 링크 붙여 넣기', paste_btn: '연결', paste_bad: 'Ashley 링크가 아니야. 브라우저에서 다시 복사해 줘.', leave_story_full: '스토리 나가기', carry_on: '{name}, 계속해', err_old_pc: '이걸 쓰려면 PC의 Ashley를 최신 버전으로 업데이트해야 해.', send_picture: '이미지 보내기', listen: '듣기', listen_stop: '멈추기', copy: '복사', copied: '복사했어', pin: '고정', unpin: '고정 해제', pinned: '기억에 고정했어', unpinned: '고정을 해제했어',
      pins_full: '고정이 가득 찼어 (20개). 먼저 하나를 해제해 줘.',
      edit: '수정', edit_title: '메시지 수정', save: '저장', cancel: '취소', saved: '저장했어',
      redo: '다시 쓰기', redoing: '다른 버전을 쓰는 중…', rewind: '여기로 돌아가기',
      rewind_q: '이 메시지로 돌아갈까? 그 뒤의 메시지는 채팅에서 빠지고, 거기서 배운 것도 잊어. 고정은 그대로야.',
      rewound: '대화를 되돌렸어', undo: '되돌리기 취소',
      delete: '삭제', delete_q: '이 메시지를 삭제할까?', deleted: '메시지를 삭제했어',
      leave_story: '나가기', companions: '캐릭터', stories: '롤플레이 스토리',
      normal_chat: '어시스턴트', normal_chat_sub: '기본 모드: 대화, 기억, PC 도우미', mode_story: '스토리', remote_title: 'PC에서 액션', remote_on: '켜짐: 어시스턴트 모드에서 부탁한 것(영상, 앱, 페이지…)이 PC에서 실행돼.', remote_need_actions: '켜져 있지만 PC의 ⚡ 액션이 꺼져 있어.', remote_off: '꺼짐. PC의 📱 모바일 창에서 켤 수 있어. ⚡ 액션이 필요해.', ready_scenes: '준비된 장면',
      saved_stories: '내 스토리', no_stories: '저장된 스토리가 아직 없어.', scene_starting: '장면을 시작하는 중…',
      new_chat: '새 채팅', new_chat_q: '새 채팅을 시작할까? 지금 채팅은 파일로 저장되고, {name}의 기억은 그대로 남아.',
      new_chat_done: '새 채팅을 시작했어',
      profile: '캐릭터 시트', f_name: '이름', f_story: '배경 이야기', f_behavior: '성격과 행동',
      f_relationship: '너와의 관계', f_extra: '스타일 메모', f_examples: '대화 예시',
      personality: 'Ashley의 스타일', personality_hint: '어떻게 말했으면 좋겠는지. 기본 규칙은 그대로야.',
      you: '나', you_persona: '나에 대해', you_persona_hint: '컴패니언이 알아야 할 너에 대한 것 (500자).',
      you_address: '뭐라고 불러 줄까?', you_address_hint: '이름이나 어떻게 대해 줬으면 하는지.',
      settings: '설정', set_memory: '장기 기억', set_memory_sub: '채팅이 바뀌어도 너에 대한 걸 기억해.',
      set_scene_chat: '장소에 맞춘 배경', set_scene_chat_sub: '채팅 배경이 있는 장소를 따라가.',
      set_scene_stories: '스토리에서 장소에 맞춘 배경', set_scene_stories_sub: '롤플레이 스토리에서는 기본으로 켜져 있어.',
      needs_vision: '지금 모델은 이미지를 못 봐. PC에서 이미지를 볼 수 있는 모델을 골라 줘.', pic_failed: '그 이미지를 읽지 못했어.',
      applying: '잠깐만…', not_here: '여기서는 쓸 수 없어.', failed: '잘 안 됐어. 다시 해 봐.',
      version: '버전',
      appearance: '채팅 모양', expressions: '표정', bg_saving: '이미지 저장 중…',
      mood_pics: '기분별 이미지', mood_pics_hint: '눌러서 바꾸거나(PC에서도 바뀌어) 작은 얼굴 위치를 맞출 수 있어.', adjust_face: '작은 얼굴 맞추기', faces_title: '채팅 속 얼굴', faces_hint: '눌러서 메시지 옆에 어떻게 보일지 정해.', crop_hint: '원을 끌어서 옮기고, 막대로 멀리/가까이 조절해.', zoom: '확대', reset_face: '자동으로 되돌리기', in_chat: '채팅에서', snd_msg: '메시지 소리', snd_msg_sub: '보낼 때, 답장이 시작될 때와 끝났을 때.', snd_ui: '버튼 소리', snd_ui_sub: '버튼과 스위치의 부드러운 클릭.', pick_image: '이미지 고르기', remove_image: '이미지 빼기', img_too_large: '이미지가 너무 커.', img_not_image: '이미지를 읽지 못했어.', sounds: '소리', sounds_sub: '보낼 때, 답장, 버튼 소리. 이 휴대폰에서만.',
    },
  };

  const K = {
    token: 'ashley.m.token',
    server: 'ashley.m.server',
    relay: 'ashley.m.relay',
    lang: 'ashley.m.lang',
    chat: 'ashley.m.chat',
    draft: 'ashley.m.draft',
    imgv: 'ashley.m.imgv',
    sounds: 'ashley.m.sounds',      // old single switch (read once, then gone)
    sndMsg: 'ashley.m.snd.msg',
    sndUi: 'ashley.m.snd.ui',
    bgRev: 'ashley.m.bgrev',        // which background the kept picture is
  };
  const store = {
    get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* full or blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* blocked */ } },
  };

  let lang = store.get(K.lang) || (navigator.language || 'en').slice(0, 2).toLowerCase();
  if (!I18N[lang]) lang = 'en';
  const t = (key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v);
    return s;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch { /* not allowed */ } };

  // ── Sounds ──────────────────────────────────────────────────────────
  // Made on the spot, nothing downloaded: a pop when you send, a soft note
  // when the reply starts, a little bell when it's done, a tick on buttons
  // and up/down on switches. They start with the first touch (browsers
  // allow no sound before) and can be turned off in Settings.
  // 2026-12-08 (Goldi: "they sound like they're in the next room"): the
  // first ones were the PC's warm low tones (196-392 Hz sines through a
  // low-pass filter). A phone's speaker plays almost nothing under ~400 Hz,
  // so all that was left was a dull hum far away. These live where a phone
  // speaker is clear (about 1-3 kHz), start in a few milliseconds (that is
  // what makes a sound feel close) and have short, bright tails.
  if (store.get(K.sounds) === 'off') {    // the old single switch was off
    store.set(K.sndMsg, 'off');
    store.set(K.sndUi, 'off');
    store.del(K.sounds);
  }
  // SOUND-VOICES-START (kept together so it can be rendered offline and measured)
  const SND = {
    // Everything goes through here: no rumble the speaker can't play, and a
    // gentle compressor so soft and loud sounds stay even.
    chain(ctx) {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 350;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20;
      comp.knee.value = 12;
      comp.ratio.value = 3;
      comp.attack.value = 0.002;
      comp.release.value = 0.12;
      hp.connect(comp);
      comp.connect(ctx.destination);
      return hp;
    },
    // A note like a small bell or a marimba bar: the tone and a few brighter
    // partials that fade before it does. at = seconds from now.
    note(ctx, out, at, freq, dur, vol) {
      const t0 = ctx.currentTime + at;
      [[1, 1, 1], [2, 0.32, 0.55], [3, 0.12, 0.35], [4.16, 0.05, 0.2]].forEach(([mul, amp, life]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * mul, t0);
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(vol * amp, t0 + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * life);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + dur * life + 0.02);
      });
    },
    // A fingertip on glass: a few milliseconds of filtered noise.
    tick(ctx, out, at, centre, vol) {
      const t0 = ctx.currentTime + at;
      if (!SND.noise || SND.noise.sampleRate !== ctx.sampleRate) {
        const len = Math.floor(ctx.sampleRate * 0.03);
        SND.noise = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = SND.noise.getChannelData(0);
        let seed = 7;                              // the same tick every time
        for (let i = 0; i < len; i++) {
          seed = (seed * 16807) % 2147483647;
          data[i] = (seed / 2147483647) * 2 - 1;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = SND.noise;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = centre;
      bp.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.001);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.018);
      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(t0);
      src.stop(t0 + 0.025);
    },
    // A quick rising pop.
    glide(ctx, out, at, from, to, dur, vol) {
      const t0 = ctx.currentTime + at;
      [[1, 1], [2, 0.22]].forEach(([mul, amp]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(from * mul, t0);
        osc.frequency.exponentialRampToValueAtTime(to * mul, t0 + dur * 0.6);
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(vol * amp, t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(out);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      });
    },
  };
  const SOUNDS = {
    send: (c, o) => { SND.glide(c, o, 0, 640, 1280, 0.11, 0.26); SND.tick(c, o, 0, 3400, 0.10); },
    writing: (c, o) => { SND.note(c, o, 0, 1175, 0.22, 0.12); },
    response: (c, o) => {
      SND.note(c, o, 0, 1047, 0.5, 0.12);
      SND.note(c, o, 0.08, 1319, 0.5, 0.11);
      SND.note(c, o, 0.16, 1568, 0.7, 0.11);
    },
    click: (c, o) => { SND.tick(c, o, 0, 2800, 0.34); SND.note(c, o, 0, 1760, 0.08, 0.12); },
    toggleOn: (c, o) => { SND.note(c, o, 0, 1175, 0.08, 0.11); SND.note(c, o, 0.05, 1568, 0.1, 0.11); },
    toggleOff: (c, o) => { SND.note(c, o, 0, 1568, 0.08, 0.10); SND.note(c, o, 0.05, 1175, 0.1, 0.10); },
  };
  // SOUND-VOICES-END
  const sound = (() => {
    let ctx = null;
    let out = null;
    let ready = false;
    const unlock = () => {
      ready = true;
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          out = SND.chain(ctx);
        }
        if (ctx.state === 'suspended') ctx.resume();
      } catch { ctx = null; out = null; }
    };
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((ev) =>
      document.addEventListener(ev, unlock, { passive: true, capture: true }));
    function play(kind, name) {
      if (!ready || !ctx || !out || document.hidden) return;
      if (store.get(kind === 'ui' ? K.sndUi : K.sndMsg) === 'off') return;
      try {
        if (ctx.state === 'suspended') ctx.resume();
        SOUNDS[name](ctx, out);
      } catch { /* no sound then */ }
    }
    return {
      send() { play('msg', 'send'); },
      writing() { play('msg', 'writing'); },
      response() { play('msg', 'response'); },
      click() { play('ui', 'click'); },
      toggle(on) { play('ui', on ? 'toggleOn' : 'toggleOff'); },
    };
  })();
  // Buttons click like the PC's; a switch goes up or down. The send button
  // has its own sound.
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest && e.target.closest('button, [role="button"]');
    if (!el || el.disabled || el.id === 'send') return;
    if (el.getAttribute('role') === 'switch') sound.toggle(el.classList.contains('on'));
    else sound.click();
  });

  // ── State ───────────────────────────────────────────────────────────
  // The page normally lives on Ashley's website; the PC also serves a copy
  // through its tunnel. The relay is always on the website.
  const onTunnel = /\.trycloudflare\.com$/i.test(location.hostname);
  const RELAY_BASE = onTunnel ? 'https://ashley-ia.pages.dev' : location.origin;
  const TUNNEL_RE = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i;
  let token = '';
  let server = '';
  let relay = '';
  let relayAskedAt = 0;
  let rev = '';
  let messages = [];         // the chat as the PC has it
  let pins = new Set();      // ids of pinned messages
  let pending = null;        // {text, image, at}: sent, not yet in the PC's chat
  let sending = false;
  let replying = false;      // the PC is writing a reply (or a new version)
  let companion = { key: 'ashley', name: 'Ashley', story: '' };
  let lookKey = '';
  let avatarFor = '';
  let avatarUrl = '';
  let failures = 0;
  let pollTimer = null;
  let polling = false;
  let pinned = true;         // the chat sits at the newest message
  let seen = new Set();      // ids already drawn (new ones get the entry animation)
  let justSent = false;      // the next own message pops instead of sliding
  let connected = false;
  let options = null;        // /api/mobile/options, for the menus
  let attachment = '';       // a picture waiting to be sent (data URL)
  let liveSeq = -1;          // the reply /api/mobile/live is about
  let liveTimer = null;
  let livePolling = false;
  let liveMood = '';         // the mood the reply being written has said so far
  let streamRow = null;      // the reply being written: one row kept across redraws
  let redoing = '';          // id of the reply getting a new version
  let lookPending = 0;       // chat-look changes the PC hasn't applied yet
  let landed = false;        // this turn's reply is already in the chat (no more "typing…" row)
  let synced = false;        // the first chat from the PC is in (what was already
                             // there when the page opened isn't written out again)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const chat = $('chat');
  const inner = $('chat-inner');
  const input = $('input');
  const sendBtn = $('send');
  const statusEl = $('status');
  const newPill = $('new-pill');

  // ── The keyboard never covers the box you type in ───────────────────
  // The tallest the page has been at this width: well under it while you
  // type means the keyboard is up, and the header shrinks to leave the chat
  // more room (.app.kb).
  let tallest = 0;
  let tallestW = 0;
  function fitViewport() {
    const vv = window.visualViewport;
    if (!vv) return;
    app.style.setProperty('--app-h', vv.height + 'px');
    app.style.setProperty('--app-top', vv.offsetTop + 'px');
    const w = Math.round(vv.width);
    if (w !== tallestW) { tallestW = w; tallest = 0; }
    tallest = Math.max(tallest, vv.height);
    app.classList.toggle('kb', document.activeElement === input && vv.height < tallest * 0.8);
    if (pinned) toBottom(false);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitViewport);
    window.visualViewport.addEventListener('scroll', fitViewport);
  }
  window.addEventListener('resize', fitViewport);
  input.addEventListener('focus', () => setTimeout(fitViewport, 350));
  input.addEventListener('blur', () => setTimeout(fitViewport, 60));

  // ── Scrolling ───────────────────────────────────────────────────────
  function nearBottom() {
    return chat.scrollHeight - chat.scrollTop - chat.clientHeight < 90;
  }
  function toBottom(smooth) {
    const go = () => chat.scrollTo({ top: chat.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    go();
    requestAnimationFrame(go);
    pinned = true;
    newPill.hidden = true;
  }
  chat.addEventListener('scroll', () => {
    pinned = nearBottom();
    if (pinned) newPill.hidden = true;
  }, { passive: true });
  // Pictures arriving late, the portrait folding, the keyboard: the chat
  // changes size; keep the newest message in view if that's where you were.
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(() => { if (pinned) toBottom(false); });
    ro.observe(inner);
    ro.observe(chat);
  }
  newPill.addEventListener('click', () => toBottom(true));

  // ── Text formatting (escaped first; *acts*, **bold**, links) ────────
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function inline(s) {
    let h = esc(s);
    h = h.replace(/\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]+)\)/g,
      (m, label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`);
    h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,
      (m, pre, url) => `${pre}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
    h = h.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em class="act">$2</em>');
    h = h.replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,!?])/g, '$1<em class="act">$2</em>');
    return h;
  }
  function format(text) {
    const paras = String(text || '').replace(/\r/g, '').trim().split(/\n{2,}/);
    return paras.map((p) => {
      const lines = p.split('\n').map((line) => {
        const head = line.match(/^#{1,6}\s+(.*)$/);
        if (head) return `<strong>${inline(head[1])}</strong>`;
        const item = line.match(/^\s*[-*•]\s+(.*)$/);
        if (item) return '• ' + inline(item[1]);
        return inline(line);
      });
      return `<p>${lines.join('<br>')}</p>`;
    }).join('');
  }
  // Reading a reply aloud with the phone's own voice (free, nothing sent
  // anywhere). The *acotaciones* are skipped, as the PC's voice does.
  const SPEECH_LANG = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', ja: 'ja-JP', de: 'de-DE', ru: 'ru-RU', ko: 'ko-KR' };
  const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  let speakingId = '';
  function speakText(text) {
    return String(text || '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*[^*]+\*/g, ' ')
      .replace(/\*/g, ' ')
      .replace(/[_~`#>]+/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function stopSpeaking() {
    speakingId = '';
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
  function speak(m) {
    stopSpeaking();
    const text = speakText(m.content);
    if (!text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[lang] || 'en-US';
    const voices = window.speechSynthesis.getVoices() || [];
    const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(u.lang.slice(0, 2)));
    if (v) u.voice = v;
    speakingId = m.id;
    u.onend = u.onerror = () => { if (speakingId === m.id) speakingId = ''; };
    window.speechSynthesis.speak(u);
  }

  function plain(text) {
    return String(text || '').replace(/\*\*?([^*]+)\*\*?/g, '$1').trim();
  }

  // ── Times ───────────────────────────────────────────────────────────
  function parseTs(ts) {
    const d = ts ? new Date(ts) : null;
    return d && !isNaN(d) ? d : null;
  }
  function timeOf(d) {
    try { return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
  }
  function dayLabel(d) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((today - day) / 86400000);
    if (diff === 0) return t('today');
    if (diff === 1) return t('yesterday');
    try { return d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' }); } catch { return d.toDateString(); }
  }

  // ── Which messages allow what (same rules as the PC's message bar) ──
  function lastAssistantId() {
    for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === 'assistant') return messages[i].id;
    return '';
  }
  function regenerableId() {
    let idx = -1;
    for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === 'assistant') { idx = i; break; }
    if (idx < 0) return '';
    if (messages.slice(idx + 1).some((m) => m.role === 'user')) return '';
    return messages.slice(0, idx).some((m) => m.role === 'user') ? messages[idx].id : '';
  }

  // ── Drawing the chat ────────────────────────────────────────────────
  function visibleList() {
    const list = messages.slice();
    if (pending) {
      list.push({ id: 'pending', role: 'user', content: pending.text, image: pending.image, ts: pending.at, pending: true });
    }
    return list;
  }

  // ── The reply as it's written (like c.ai) ───────────────────────────
  // While the PC writes a phone reply, /api/mobile/live gives the text so far
  // in bursts, a few times a second. Shown as they arrive, the words would
  // come out in clumps and stop; instead the page stays a little behind and
  // lets them out at an even pace that follows how fast the text is coming,
  // each word fading in. A reply that lands whole (written on the PC, or
  // with no live text) comes out the same way once.
  const FADE_MS = 340;          // how long a new word takes to fade in
  const LAG_S = 1.1;            // how far behind the arriving text the words stay
  const READ_CPS = 150;         // letters a second: the pace the words come out at most
  const reveal = {
    id: '', target: '', shown: 0, open: false, mode: 'live', rate: 0, speed: 0,
    inRate: 0, lastArrive: 0, raf: 0, last: 0, el: null, painted: null, times: [], lastWordAt: 0,
  };
  function revealing(id) {
    return !!id && reveal.id === id && (reveal.open || reveal.shown < reveal.target.length || !!reveal.raf);
  }
  function cutAt(text, n) {
    if (n >= text.length) return text;
    const i = Math.floor(n);
    // whole words only: up to the last space or line break before n
    for (let j = i; j > Math.max(0, i - 40); j--) if (/\s/.test(text[j])) return text.slice(0, j);
    return text.slice(0, i);
  }
  function formatPartial(text) {
    // An *acotación* or **bold** still open is closed for now, so it shows in
    // italics as it's written instead of as a stray asterisk.
    let x = text.replace(/\*+\s*$/, '');
    if (((x.match(/\*\*/g) || []).length) % 2) x += '**';
    if (((x.replace(/\*\*/g, '').match(/\*/g) || []).length) % 2) x += '*';
    return format(x);
  }
  const DOTS = '<span class="dots"><i></i><i></i><i></i></span>';
  // The words that came out in the last FADE_MS are wrapped in a span whose
  // fade starts as far back as the word is old, so painting the text again
  // (one more word) never restarts a fade that's under way.
  function fadeYoungWords(el, now) {
    const nodes = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const counts = nodes.map((n) => (n.nodeValue.match(/\S+/g) || []).length);
    const total = counts.reduce((a, b) => a + b, 0);
    const times = reveal.times;
    if (times.length > total) times.length = total;
    if (times.length < total) {
      while (times.length < total) times.push(now);
      reveal.lastWordAt = now;
    }
    let young = total;
    while (young > 0 && now - times[young - 1] < FADE_MS) young--;
    if (young >= total || reduceMotion) return;
    let k = total;
    for (let i = nodes.length - 1; i >= 0 && k > young; i--) {
      const start = k - counts[i];
      k = start;
      if (!counts[i]) continue;
      const frag = document.createDocumentFragment();
      let w = start;
      for (const part of nodes[i].nodeValue.split(/(\s+)/)) {
        if (!part) continue;
        const word = !/^\s+$/.test(part);
        if (!word || w < young) {
          frag.appendChild(document.createTextNode(part));
          if (word) w++;
          continue;
        }
        const span = document.createElement('span');
        span.className = 'w';
        span.style.animationDelay = -Math.round(now - times[w]) + 'ms';
        span.textContent = part;
        frag.appendChild(span);
        w++;
      }
      nodes[i].parentNode.replaceChild(frag, nodes[i]);
    }
  }
  function paintInto(el, text, now) {
    const row = el.closest('.row');
    if (!text) {
      el.innerHTML = DOTS;
      if (row) row.classList.add('typing');
      return;
    }
    if (row) row.classList.remove('typing');
    el.innerHTML = formatPartial(text);
    fadeYoungWords(el, now || performance.now());
  }
  function paintReveal(now) {
    const el = reveal.el;
    if (!el || !el.isConnected) return;
    const text = cutAt(reveal.target, reveal.shown);
    if (text === reveal.painted) return;
    reveal.painted = text;
    paintInto(el, text, now);
  }
  function step(now) {
    reveal.raf = 0;
    // Real time since the last frame (a slow or busy phone skips frames: the
    // words keep their pace instead of crawling); a long pause counts as 1 s.
    const dt = Math.min(1000, Math.max(0, now - (reveal.last || now))) / 1000;
    reveal.last = now;
    const len = reveal.target.length;
    const backlog = len - reveal.shown;
    let want;
    if (reveal.mode === 'paced') want = reveal.rate;
    else if (reveal.open) {
      // Follow the text's own speed, a bit faster when it piles up and a bit
      // slower when the words are about to run out, so they never stop dead;
      // at most a reading pace (a fast model would throw it all out at once),
      // a little more if it falls far behind.
      const inRate = reveal.inRate || 45;
      want = inRate * Math.max(0.15, Math.min(3, backlog / Math.max(8, inRate * LAG_S)));
      want = Math.min(want, READ_CPS + Math.max(0, backlog - 300) * 0.4);
    } else {
      // It's all here: speed up gently and finish within a couple of seconds.
      want = Math.max(40, reveal.speed, Math.min(READ_CPS * 2.5, backlog / 1.8));
    }
    want = Math.min(600, want);
    reveal.speed += (want - reveal.speed) * (1 - Math.exp(-dt / 0.25));   // the pace changes smoothly
    if (backlog > 0) {
      reveal.shown = Math.min(len, reveal.shown + Math.max(4, reveal.speed) * dt);
      paintReveal(now);
    }
    if (reveal.shown < len) { reveal.raf = requestAnimationFrame(step); return; }
    if (reveal.open) return;            // waits for more text (kickReveal)
    if (now - reveal.lastWordAt < FADE_MS) { reveal.raf = requestAnimationFrame(step); return; }
    finishReveal();
  }
  function kickReveal() {
    if (reveal.raf) return;
    reveal.last = performance.now();
    reveal.raf = requestAnimationFrame(step);
  }
  // More of the live text: note how fast it's coming.
  function feedLive(text) {
    const now = performance.now();
    const added = text.length - reveal.target.length;
    if (added > 0) {
      if (reveal.lastArrive && reveal.target.length) {
        const inst = added / Math.max(0.05, (now - reveal.lastArrive) / 1000);
        reveal.inRate = reveal.inRate ? reveal.inRate * 0.65 + inst * 0.35 : inst;
        reveal.inRate = Math.max(12, Math.min(400, reveal.inRate));
      }
      reveal.lastArrive = now;
    }
    reveal.target = text;
    kickReveal();
  }
  function pace(text) {
    const dur = Math.max(0.9, Math.min(4, text.length / READ_CPS));
    return text.length / dur;
  }
  function startReveal(id, text, mode) {
    if (reveal.raf) cancelAnimationFrame(reveal.raf);
    reveal.raf = 0;
    reveal.id = id;
    reveal.target = text || '';
    reveal.open = mode === 'live';
    reveal.mode = mode;
    reveal.rate = mode === 'paced' ? pace(reveal.target) : 0;
    reveal.speed = mode === 'paced' ? reveal.rate * 0.5 : 0;
    reveal.inRate = 0;
    reveal.lastArrive = 0;
    reveal.times = [];
    reveal.lastWordAt = 0;
    // the first word straight away: no empty bubble
    const sp = reveal.target.search(/\s/);
    reveal.shown = mode === 'paced' ? (sp > 0 ? sp : reveal.target.length) : 0;
    reveal.el = null;
    reveal.painted = null;
    if (reveal.target) kickReveal();
  }
  function stopReveal() {
    if (reveal.raf) cancelAnimationFrame(reveal.raf);
    reveal.raf = 0;
    reveal.id = '';
    reveal.open = false;
    reveal.el = null;
    reveal.painted = null;
    reveal.times = [];
  }
  function finishReveal() {
    const id = reveal.id;
    const el = reveal.el;
    stopReveal();
    const m = messages.find((x) => x.id === id);
    if (el && el.isConnected && m) {
      el.innerHTML = format(m.content);
      const row = el.closest('.row');
      if (row) row.classList.remove('revealing', 'typing');
    }
  }
  // The newest reply, if the page hasn't drawn it yet, comes out bit by bit:
  // carrying on from the text we watched being written, or from the start.
  function planReveal(list, animate) {
    if (redoing && !replying && !sending && reveal.id === redoing) {
      const m = list.find((x) => x.id === redoing);
      redoing = '';
      if (m && m.content && reveal.open) {
        reveal.target = m.content;
        reveal.open = false;
        if (reveal.shown > m.content.length) reveal.shown = m.content.length;
        kickReveal();
      } else stopReveal();
    }
    if (!animate) return;
    let fresh = null;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].role === 'assistant') { fresh = list[i]; break; }
    }
    if (!fresh || seen.has(fresh.id)) return;
    if (reveal.id === 'live') {
      streamRow = null;
      landed = true;
      if (!fresh.content) { stopReveal(); return; }
      seen.add(fresh.id);            // it's already on screen: no landing hop
      sound.response();
      const had = reveal.shown;
      reveal.id = fresh.id;
      reveal.target = fresh.content;
      reveal.open = false;
      if (!had) { reveal.mode = 'paced'; reveal.rate = pace(fresh.content); reveal.speed = reveal.rate * 0.5; }
      if (reveal.shown > fresh.content.length) reveal.shown = fresh.content.length;
      kickReveal();
    } else if (synced && fresh.content && !document.hidden && !reduceMotion && fresh.content.length > 24) {
      startReveal(fresh.id, fresh.content, 'paced');
    }
  }

  function render(opts) {
    const force = opts && opts.forceBottom;
    const stay = force || pinned || nearBottom();
    const hadAny = inner.querySelector('[data-id]') !== null;
    const frag = document.createDocumentFragment();
    const list = visibleList();
    const lastA = lastAssistantId();
    const animate = seen.size > 0;
    planReveal(list, animate);
    let lastDay = '';
    let gotNew = false;
    list.forEach((m, i) => {
      const d = parseTs(m.ts);
      const dk = d ? d.toDateString() : '';
      if (dk && dk !== lastDay) {
        lastDay = dk;
        const sep = document.createElement('div');
        sep.className = 'day';
        sep.textContent = dayLabel(d);
        frag.appendChild(sep);
      }
      const next = list[i + 1];
      const prev = list[i - 1];
      const isNew = animate && !seen.has(m.id);
      if (isNew && !m.pending && m.role !== 'user') gotNew = true;
      frag.appendChild(m.role === 'system'
        ? sysNode(m, isNew)
        : msgNode(m, isNew, !next || next.role !== m.role, !prev || prev.role !== m.role, m.id === lastA));
    });
    if (!list.length) {
      // A fresh chat: the companion's face, name and a nudge to start.
      const e = document.createElement('div');
      e.className = 'empty';
      const card = document.createElement('div');
      card.className = 'empty-card';
      const av = document.createElement('div');
      av.className = 'empty-av';
      if (avatarUrl) av.style.backgroundImage = `url("${avatarUrl}")`;
      else av.textContent = (companion.name || 'A').charAt(0).toUpperCase();
      const nm = document.createElement('b');
      nm.textContent = companion.name;
      const hint = document.createElement('span');
      hint.textContent = t('empty', { name: companion.name });
      card.append(av, nm, hint);
      e.appendChild(card);
      frag.appendChild(e);
    }
    if ((sending || replying) && !redoing && !landed) frag.appendChild(streamNode());
    else streamRow = null;
    inner.replaceChildren(frag);
    updateSend();
    list.forEach((m) => { if (!m.pending) seen.add(m.id); });
    seen.add('·');
    if (gotNew) sound.response();
    if (stay) toBottom(hadAny && !force);
    else if (gotNew) {
      $('new-pill-text').textContent = t('new_messages');
      newPill.hidden = false;
    }
  }

  function msgNode(m, isNew, isLast, isFirst, isLastAssistant) {
    const row = document.createElement('div');
    row.className = 'row ' + (m.role === 'user' ? 'user' : 'assistant');
    if (isLast) row.classList.add('last');
    if (isFirst) row.classList.add('gap');
    if (m.pending) {
      row.classList.add('pending');
      if (justSent) { row.classList.add('pop'); justSent = false; }
    } else if (isNew) row.classList.add(m.role === 'user' ? 'enter' : 'hop');
    row.dataset.id = m.id;
    // The companion's face, as their mood was in this reply.
    if (m.role !== 'user') row.appendChild(faceNode(revealing(m.id) && redoing === m.id ? (liveMood || 'thinking') : m.mood));
    const col = document.createElement('div');
    col.className = 'col';
    const b = document.createElement('div');
    b.className = 'bubble';
    if (m.image) {
      const img = document.createElement('img');
      img.className = 'pic';
      img.alt = '';
      img.src = m.image;
      b.appendChild(img);
    } else if (m.image_omitted) {
      const off = document.createElement('div');
      off.className = 'pic-off';
      off.textContent = '📷 ' + t('picture');
      b.appendChild(off);
    }
    if (m.content || revealing(m.id)) {
      const body = document.createElement('div');
      body.className = 'body';
      b.appendChild(body);
      if (revealing(m.id)) {
        row.classList.add('revealing');
        reveal.el = body;
        reveal.painted = cutAt(reveal.target, reveal.shown);
        paintInto(body, reveal.painted);
      } else body.innerHTML = format(m.content);
    }
    const d = parseTs(m.ts);
    const isPinned = pins.has(m.id);
    if ((isLast && d) || isPinned) {
      const meta = document.createElement('span');
      meta.className = 'meta';
      if (isPinned) {
        const p = document.createElement('span');
        p.className = 'pin';
        p.textContent = '📌';
        meta.appendChild(p);
      }
      if (isLast && d) {
        const tm = document.createElement('span');
        tm.textContent = timeOf(d);
        meta.appendChild(tm);
      }
      b.appendChild(meta);
    }
    if (!m.pending) b.addEventListener('click', (e) => onBubbleTap(e, m));
    col.appendChild(b);
    if (isLastAssistant && m.variant && !replying) col.appendChild(versionsNode(m));
    row.appendChild(col);
    return row;
  }

  function versionsNode(m) {
    const box = document.createElement('div');
    box.className = 'versions';
    const mk = (dir, path) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', t('version'));
      btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        buzz();
        const r = await messageOp('version', m.id, { dir });
        if (!r.ok) toast(errorText(r.error));
      });
      return btn;
    };
    box.appendChild(mk('prev', 'm15 18-6-6 6-6'));
    const lab = document.createElement('span');
    lab.textContent = m.variant;
    box.appendChild(lab);
    box.appendChild(mk('next', 'm9 18 6-6-6-6'));
    return box;
  }

  function sysNode(m, isNew) {
    const el = document.createElement('div');
    el.className = 'sys' + (m.verdict ? ' card ' + m.verdict : '') + (isNew ? ' enter' : '');
    el.dataset.id = m.id;
    el.innerHTML = format(m.content);
    return el;
  }

  // The reply being written: the same row from the three dots to the last
  // word, so nothing jumps; it slides in once.
  function streamNode() {
    if (!streamRow) {
      const row = document.createElement('div');
      row.className = 'row assistant last gap typing revealing enter';
      row.dataset.id = 'live';
      row.addEventListener('animationend', () => row.classList.remove('enter'), { once: true });
      row.appendChild(faceNode(liveMood || 'thinking'));
      const col = document.createElement('div');
      col.className = 'col';
      const b = document.createElement('div');
      b.className = 'bubble';
      const body = document.createElement('div');
      body.className = 'body';
      body.innerHTML = DOTS;
      b.appendChild(body);
      col.appendChild(b);
      row.appendChild(col);
      streamRow = row;
      if (reveal.id !== 'live') startReveal('live', '', 'live');
    }
    if (reveal.id === 'live') {
      reveal.el = streamRow.querySelector('.body');
      reveal.painted = null;
      paintReveal();
    }
    return streamRow;
  }

  // ── The companion's face next to each reply ─────────────────────────
  // The mood's picture cropped round the face (/api/mobile/face), kept on the
  // phone like the avatar. Until it's here, the avatar stands in.
  const faceCache = new Map();    // 'companion|mood' → blob URL ('' = none)
  const faceAsked = new Set();    // fetched from the PC this visit
  // Changes when the companion's pictures do (a new one chosen on the
  // phone or the PC): the faces and portraits kept on the phone go with it.
  let imgV = store.get(K.imgv) || '';
  const faceKey = (mood) => companion.key + '@' + imgV + '|' + (mood || 'default');
  function faceNode(mood) {
    const el = document.createElement('div');
    el.className = 'face';
    paintFace(el, mood);
    return el;
  }
  function paintFace(el, mood) {
    const md = mood || 'default';
    el.dataset.face = '1';
    el.dataset.mood = md;
    const url = faceCache.get(faceKey(md));
    if (url) {
      el.style.backgroundImage = `url("${url}")`;
      el.dataset.has = '1';
    } else {
      if (avatarUrl && !el.dataset.has) el.style.backgroundImage = `url("${avatarUrl}")`;
      loadFace(md);
    }
  }
  function setFace(el, mood) {
    // A face changing on screen gives a little pop.
    const md = mood || 'default';
    if (!el || el.dataset.mood === md) return;
    paintFace(el, md);
    el.classList.remove('swap');
    void el.offsetWidth;
    el.classList.add('swap');
  }
  function showFace(key, url) {
    const cut = key.lastIndexOf('|');
    const md = key.slice(cut + 1);
    if (key.slice(0, cut) !== companion.key + '@' + imgV) return;
    document.querySelectorAll(`[data-face][data-mood="${md}"]`).forEach((el) => {
      if (url) { el.style.backgroundImage = `url("${url}")`; el.dataset.has = '1'; }
    });
  }
  async function loadFace(mood) {
    const key = faceKey(mood);
    if (faceAsked.has(key)) return;
    faceAsked.add(key);
    if (!faceCache.has(key)) {
      const kept = await imgStore.get('f:' + key);
      if (kept && !faceCache.get(key)) {
        faceCache.set(key, URL.createObjectURL(kept));
        showFace(key, faceCache.get(key));
      }
    }
    if (!token || !connected) { faceAsked.delete(key); return; }
    try {
      const res = await api('/api/mobile/face?mood=' + encodeURIComponent(mood || 'default'), { timeout: 15000 });
      if (!res.ok) { if (!faceCache.has(key)) faceCache.set(key, ''); return; }
      const blob = await res.blob();
      imgStore.put('f:' + key, blob);
      const old = faceCache.get(key);
      const url = URL.createObjectURL(blob);
      faceCache.set(key, url);
      showFace(key, url);
      if (old) setTimeout(() => URL.revokeObjectURL(old), 4000);
    } catch { faceAsked.delete(key); }
  }

  // ── Header, portrait, background ────────────────────────────────────
  function setStatus(kind) {
    statusEl.textContent = kind ? t(kind) : '';
    if (kind === 'online') {
      const dot = document.createElement('span');
      dot.className = 'live-dot';
      dot.setAttribute('aria-hidden', 'true');
      statusEl.prepend(dot);
    }
    statusEl.className = 'status' + (kind === 'typing' ? ' typing' : (kind === 'reconnecting' || kind === 'unreachable') ? ' warn' : '');
  }
  function refreshStatus() {
    if (!connected) return;
    if (failures >= 2) setStatus(failures >= 4 ? 'unreachable' : 'reconnecting');
    else setStatus(replying || sending ? 'typing' : 'online');
  }
  function applyCompanion(c) {
    if (!c) return;
    const changed = c.key !== companion.key;
    companion = { key: c.key || 'ashley', name: c.name || 'Ashley', story: c.story || '' };
    $('name').textContent = companion.name;
    $('avatar-initial').textContent = (companion.name || 'A').trim().charAt(0).toUpperCase();
    document.title = companion.name;
    input.placeholder = t('placeholder', { name: companion.name });
    autosize();
    // Always in sight: the everyday Assistant chat or a role-play story.
    const mode = $('mode');
    mode.textContent = companion.story ? '📖 ' + t('mode_story') : t('normal_chat') + (c.pc_actions ? ' ⚡' : '');
    mode.title = !companion.story && c.pc_actions ? t('remote_on') : '';
    mode.className = 'mode-pill' + (companion.story ? ' story' : '');
    mode.hidden = false;
    if (changed) {
      portraitCache.forEach((url) => URL.revokeObjectURL(url));
      portraitCache.clear();
      options = null;
    }
    if (typeof c.img_v === 'string' && c.img_v !== imgV) {
      // New pictures: ask for the faces and portraits again.
      imgV = c.img_v;
      store.set(K.imgv, imgV);
      faceAsked.clear();
      portraitCache.forEach((url) => URL.revokeObjectURL(url));
      portraitCache.clear();
      avatarFor = '';
      if (!changed) {
        document.querySelectorAll('[data-face]').forEach((el) => {
          delete el.dataset.has;
          paintFace(el, el.dataset.mood);
        });
      }
    }
    if (changed || avatarFor !== companion.key) loadAvatar();
  }
  // Pictures kept on the phone so the page opens already painted, before the
  // PC answers (the Cache API: no size worries, never sent anywhere).
  const IMG_CACHE = 'ashley-m-img';
  const imgStore = {
    ok: typeof caches !== 'undefined' && window.isSecureContext,
    async get(name) {
      if (!this.ok) return null;
      try {
        const c = await caches.open(IMG_CACHE);
        const r = await c.match('/__ashley_img/' + encodeURIComponent(name));
        return r ? await r.blob() : null;
      } catch { return null; }
    },
    put(name, blob) {
      if (!this.ok || !blob) return;
      caches.open(IMG_CACHE)
        .then((c) => c.put('/__ashley_img/' + encodeURIComponent(name), new Response(blob)))
        .catch(() => {});
    },
    del(name) {
      if (!this.ok) return;
      caches.open(IMG_CACHE)
        .then((c) => c.delete('/__ashley_img/' + encodeURIComponent(name)))
        .catch(() => {});
    },
    clear() { if (this.ok) caches.delete(IMG_CACHE).catch(() => {}); },
  };
  function setAvatarUrl(url) {
    if (avatarUrl && avatarUrl !== url) URL.revokeObjectURL(avatarUrl);
    avatarUrl = url;
    const av = $('avatar');
    av.style.backgroundImage = `url("${avatarUrl}")`;
    av.classList.add('has-img');
    document.querySelectorAll('[data-face]:not([data-has])').forEach((el) => { el.style.backgroundImage = `url("${avatarUrl}")`; });
    inner.querySelectorAll('.empty-av').forEach((el) => { el.textContent = ''; el.style.backgroundImage = `url("${avatarUrl}")`; });
  }

  let avatarLoading = '';
  async function loadAvatar() {
    const forKey = companion.key;
    if (!token || avatarLoading === forKey) return;
    avatarLoading = forKey;
    try {
      const res = await api('/api/mobile/avatar', { timeout: 15000 });
      if (!res.ok || forKey !== companion.key) return;
      avatarFor = forKey;
      const blob = await res.blob();
      imgStore.put('a:' + forKey, blob);
      setAvatarUrl(URL.createObjectURL(blob));
    } catch { /* keep the initial */ } finally {
      avatarLoading = '';
    }
  }

  // A mood's whole picture (the character sheet shows it big).
  const portraitCache = new Map();
  async function portraitUrl(mood) {
    const key = companion.key + '@' + imgV + '|' + (mood || 'default');
    if (portraitCache.has(key)) return portraitCache.get(key);
    const kept = await imgStore.get('p:' + key);
    if (kept) {
      const url = URL.createObjectURL(kept);
      portraitCache.set(key, url);
      return url;
    }
    try {
      const res = await api('/api/mobile/portrait?mood=' + encodeURIComponent(mood || 'default'), { timeout: 20000 });
      if (!res.ok) return '';
      const blob = await res.blob();
      imgStore.put('p:' + key, blob);
      const url = URL.createObjectURL(blob);
      portraitCache.set(key, url);
      return url;
    } catch { return ''; }
  }

  // The chat's background, as the PC draws it.
  const bgCache = new Map();
  let bgFront = 'a';
  let lastLook = null;
  let lastTheme = null;
  async function applyLook(lk, storedUrl) {
    if (!lk) return;
    const key = JSON.stringify(lk);
    if (key === lookKey) return;
    lookKey = key;
    lastLook = lk;
    const mode = lk.mode;
    const dim = $('bg-dim');
    if (mode === 'none') {
      $('bg-a').classList.remove('on');
      $('bg-b').classList.remove('on');
      dim.classList.remove('on');
      app.classList.remove('has-bg');
      return;
    }
    const style = { backgroundImage: 'none', backgroundColor: 'transparent', filter: 'none', transform: 'none',
      backgroundPosition: `${lk.x}% ${lk.y}%`, transformOrigin: `${lk.x}% ${lk.y}%` };
    if (mode === 'color') {
      style.backgroundColor = lk.color;
    } else if (mode === 'gradient') {
      style.backgroundImage = `linear-gradient(160deg, ${lk.color} 0%, ${lk.color2} 100%)`;
    } else {
      let url = bgCache.get(lk.rev) || storedUrl;
      if (storedUrl) bgCache.set(lk.rev, storedUrl);
      if (!url) {
        try {
          const res = await api('/api/mobile/background?v=' + encodeURIComponent(lk.rev), { timeout: 25000 });
          if (!res.ok) { lookKey = ''; return; }
          const blob = await res.blob();
          url = URL.createObjectURL(blob);
          bgCache.set(lk.rev, url);
          if (bgCache.size > 6) {
            const first = bgCache.keys().next().value;
            URL.revokeObjectURL(bgCache.get(first));
            bgCache.delete(first);
          }
          // Kept for next time under its own place, and only if it is still
          // the one to show: a late answer for another place (the park after
          // switching to a bedroom story) used to stay as "the" background.
          if (key === lookKey) {
            const prev = store.get(K.bgRev);
            if (prev && prev !== lk.rev) imgStore.del('bg:' + prev);
            imgStore.put('bg:' + lk.rev, blob);
            store.set(K.bgRev, lk.rev);
          }
        } catch { lookKey = ''; return; }
      }
      if (key !== lookKey) return;
      style.backgroundImage = `url("${url}")`;
      const blur = Number(lk.blur) || 0;
      const zoom = (Number(lk.zoom) || 100) / 100;
      const scale = zoom * (blur ? 1.06 : 1);
      if (blur) style.filter = `blur(${blur}px)`;
      if (scale !== 1) style.transform = `scale(${scale})`;
    }
    const back = bgFront === 'a' ? 'b' : 'a';
    const el = $('bg-' + back);
    Object.assign(el.style, style);
    el.classList.add('on');
    $('bg-' + bgFront).classList.remove('on');
    bgFront = back;
    dim.style.background = `rgba(0,0,0,${Number(lk.dim) || 0})`;
    dim.classList.add('on');
    app.classList.add('has-bg');
  }

  // The fonts of Ajustes → Apariencia del chat (the same Google Fonts the PC
  // loads), fetched only when one is in use.
  const FONT_STACKS = {
    inter: "'Inter', system-ui, -apple-system, sans-serif",
    nunito: "'Nunito', system-ui, sans-serif",
    rounded: "'M PLUS Rounded 1c', 'Nunito', system-ui, sans-serif",
    lora: "'Lora', Georgia, serif",
    cormorant: "'Cormorant Garamond', Georgia, serif",
    caveat: "'Caveat', 'Segoe Print', cursive",
    typewriter: "'Courier Prime', 'Courier New', monospace",
    system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  };
  const FONT_FILES = {
    inter: 'Inter:wght@400;600;700',
    nunito: 'Nunito:ital,wght@0,400;0,600;1,400',
    rounded: 'M+PLUS+Rounded+1c:wght@400;700',
    lora: 'Lora:ital,wght@0,400;0,600;1,400',
    cormorant: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500',
    caveat: 'Caveat:wght@400;600',
    typewriter: 'Courier+Prime:ital,wght@0,400;0,700;1,400',
  };
  const fontsLoaded = new Set();
  function loadFont(id) {
    if (!FONT_FILES[id] || fontsLoaded.has(id)) return;
    fontsLoaded.add(id);
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + FONT_FILES[id] + '&display=swap';
    document.head.appendChild(l);
  }
  const HEX = /^#[0-9a-f]{6}$/i;
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgba = (h, a) => `rgba(${rgbOf(h).join(',')},${a})`;
  const shade = (h, f) => '#' + rgbOf(h).map((c) => Math.max(0, Math.min(255, Math.round(c * f))).toString(16).padStart(2, '0')).join('');
  function luminance(h) {
    const ch = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const [r, g, b] = rgbOf(h);
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  }
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  const numIn = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
  function blend(top, bottom, a) {
    const t1 = rgbOf(top), b1 = rgbOf(bottom);
    return '#' + t1.map((c, i) => Math.round(c * a + b1[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
  }
  // Worst text/bubble contrast, as the PC's panel judges it (below 4.5 it warns).
  function readability(lk) {
    const op = numIn(lk.opacity, 0.35, 1, 0.92);
    return Math.min(...['ai_bubble', 'user_bubble'].map((k) => contrast(lk.text, blend(lk[k], '#120a0e', op))));
  }
  function paintTheme(th) {
    const root = document.documentElement.style;
    const c = (k, d) => (typeof th[k] === 'string' && HEX.test(th[k]) ? th[k] : d);
    const ai = c('ai_bubble', '#321a26');
    const user = c('user_bubble', '#523726');
    const surface = c('surface', '#1a0a10');
    const op = numIn(th.opacity, 0.35, 1, 0.92);
    root.setProperty('--accent', c('accent', '#d4a373'));
    root.setProperty('--surface', surface);
    root.setProperty('--ai', ai);
    root.setProperty('--user', user);
    root.setProperty('--text', c('text', '#f5ebd5'));
    root.setProperty('--ai-bg', `linear-gradient(135deg, ${rgba(ai, op)} 0%, ${rgba(shade(ai, 0.8), op)} 100%)`);
    root.setProperty('--user-bg', `linear-gradient(135deg, ${rgba(user, op)} 0%, ${rgba(shade(user, 0.8), op)} 100%)`);
    // The PC's sizes, scaled to a phone (its 17 px text is 15.5 here).
    root.setProperty('--r', Math.round(numIn(th.radius, 0, 32, 22) * 0.82) + 'px');
    root.setProperty('--col-w', Math.min(96, numIn(th.width, 55, 95, 78) + 4) + '%');
    root.setProperty('--fs', Math.round(numIn(th.font_size, 13, 26, 17) * 0.91 * 2) / 2 + 'px');
    root.setProperty('--lh', String(numIn(th.line_height, 1.2, 2, 1.6)));
    const font = FONT_STACKS[th.font] ? th.font : 'inter';
    loadFont(font);
    root.setProperty('--font', FONT_STACKS[font]);
    const light = luminance(surface) > 0.4;
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    app.classList.toggle('light', light);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', surface);
  }
  function applyTheme(th) {
    if (!th) return;
    lastTheme = th;
    paintTheme(th);
  }
  function applyLang(l) {
    if (!l || !I18N[l] || l === lang) return;
    lang = l;
    store.set(K.lang, l);
    document.documentElement.lang = l;
    labelChrome();
    render();
  }
  function labelChrome() {
    sendBtn.setAttribute('aria-label', t('send'));
    $('menu-btn').setAttribute('aria-label', t('menu'));
    $('pic-btn').setAttribute('aria-label', t('send_picture'));
    $('paste-input').placeholder = t('paste_ph');
    $('paste-btn').textContent = t('paste_btn');
    input.placeholder = t('placeholder', { name: companion.name });
    autosize();
  }

  // ── Full screens and little messages ────────────────────────────────
  function showScreen(icon, title, body, btnLabel, onBtn) {
    connected = false;
    $('screen-icon').textContent = icon;
    $('screen-title').textContent = title;
    $('screen-body').textContent = body;
    const btn = $('screen-btn');
    btn.hidden = !btnLabel;
    btn.textContent = btnLabel || '';
    btn.onclick = onBtn || null;
    $('screen').hidden = false;
    $('paste').hidden = true;
    for (const id of ['chat', 'composer', 'menu-btn', 'banner', 'attach']) $(id).hidden = true;
    newPill.hidden = true;
    statusEl.textContent = '';
  }
  function showChat() {
    $('screen').hidden = true;
    chat.hidden = false;
    $('composer').hidden = false;
    $('menu-btn').hidden = false;
    $('attach').hidden = !attachment;
  }
  let toastTimer = null;
  function toast(text, action) {
    const el = $('toast');
    $('toast-text').textContent = text;
    const btn = $('toast-btn');
    btn.hidden = !action;
    if (action) {
      btn.textContent = action.label;
      btn.onclick = () => { el.hidden = true; action.run(); };
    }
    // With a sheet open the toast goes to the top, clear of its fields.
    el.classList.toggle('top', !$('sheet-wrap').hidden);
    el.hidden = false;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, action ? 8000 : 3800);
  }
  function banner(text) {
    const el = $('banner');
    el.hidden = !text;
    el.textContent = text || '';
  }

  // ── Talking to the PC ───────────────────────────────────────────────
  async function api(path, opts) {
    const o = opts || {};
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), o.timeout || 20000);
    try {
      return await fetch(server + path, {
        method: o.method || 'GET',
        headers: Object.assign({ 'X-Ashley-Token': token }, o.body ? { 'Content-Type': 'application/json' } : {}),
        body: o.body ? JSON.stringify(o.body) : undefined,
        cache: 'no-store',
        signal: ctrl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  // The PC's address changed (Ashley restarted): the relay knows the new one.
  // Adopted only if the PC there accepts this phone's token.
  async function askRelay() {
    if (!relay || !token || Date.now() - relayAskedAt < 8000) return false;
    relayAskedAt = Date.now();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      let res;
      try {
        res = await fetch(RELAY_BASE + '/api/relay/' + encodeURIComponent(relay), { cache: 'no-store', signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) return false;
      const data = await res.json();
      const url = String(data.url || '');
      if (!TUNNEL_RE.test(url) || url === server) return false;
      const before = server;
      server = url;
      let ok = false;
      try {
        const st = await api('/api/mobile/status', { timeout: 12000 });
        if (st.ok) ok = !!(await st.json()).paired;
      } catch { ok = false; }
      if (!ok) { server = before; return false; }
      store.set(K.server, url);
      rev = '';
      lookKey = '';
      return true;
    } catch {
      return false;
    }
  }

  function saveCache() {
    try {
      store.set(K.chat, JSON.stringify({
        companion,
        look: lastLook,
        theme: lastTheme,
        messages: messages.slice(-50).map((m) => ({ ...m, image: m.image && m.image.length < 120000 ? m.image : '' })),
      }));
    } catch { /* storage full */ }
  }
  // The portrait, avatar and background from last time, shown at once.
  let cachedLook = null;
  async function paintFromStore() {
    const key = companion.key;
    const av = avatarUrl ? null : await imgStore.get('a:' + key);
    if (key !== companion.key) return;
    if (av && !avatarUrl) setAvatarUrl(URL.createObjectURL(av));
    if (cachedLook && !lookKey) {
      if (!['none', 'color', 'gradient'].includes(cachedLook.mode)) {
        imgStore.del('bg');   // the old picture kept without its place
        const bg = cachedLook.rev ? await imgStore.get('bg:' + cachedLook.rev) : null;
        if (bg && !lookKey) applyLook(cachedLook, URL.createObjectURL(bg));
      } else {
        applyLook(cachedLook);
      }
    }
  }

  function loadCache() {
    try {
      const c = JSON.parse(store.get(K.chat) || 'null');
      if (c && Array.isArray(c.messages)) {
        messages = c.messages;
        if (c.theme) applyTheme(c.theme);
        if (c.companion) applyCompanion(c.companion);
        cachedLook = c.look || null;
        return true;
      }
    } catch { /* broken cache */ }
    return false;
  }

  function settlePending() {
    // The PC wrote our message into its chat: the copy shown while sending
    // is no longer needed.
    if (!pending) return;
    const tail = messages.slice(-8);
    const real = tail.find((m) => m.role === 'user' && m.content === pending.text && String(m.id).startsWith('mobile-u-'));
    if (real) {
      // Same place, same look: it must not slide in again ("sent twice").
      seen.add(real.id);
      pending = null;
    }
  }

  async function poll() {
    if (polling || !token) return;
    polling = true;
    try {
      const res = await api('/api/mobile/chat?rev=' + encodeURIComponent(rev), { timeout: 15000 });
      if (res.status === 401) return badToken();
      if (res.status === 404) return accessOff();
      if (!res.ok) throw new Error('http ' + res.status);
      const data = await res.json();
      if (failures) { failures = 0; banner(''); }
      applyLang(data.lang);
      if (!lookPending) applyTheme(data.theme);
      applyCompanion(data.companion);
      applyLook(data.look);
      const wasReplying = replying;
      replying = !!data.replying;
      if (replying && !wasReplying) scheduleLive(0);
      const newPins = new Set(data.pins || []);
      const pinsChanged = newPins.size !== pins.size || [...newPins].some((p) => !pins.has(p));
      pins = newPins;
      if (Array.isArray(data.messages)) {
        messages = data.messages;
        rev = data.rev || '';
        settlePending();
        render();
        saveCache();
      } else if (wasReplying !== replying || pinsChanged) {
        render();
      }
      synced = true;
      refreshStatus();
    } catch (e) {
      failures += 1;
      if (failures >= 2 && await askRelay()) {
        failures = 0;
        banner('');
      } else if (failures >= 4) {
        banner(t('down_banner'));
      }
      refreshStatus();
    } finally {
      polling = false;
      schedule();
    }
  }

  function schedule() {
    clearTimeout(pollTimer);
    if (!connected || document.hidden) return;
    let ms = sending || replying ? 1200 : 2500;
    if (failures) ms = Math.min(20000, 2500 * Math.pow(2, Math.min(failures - 1, 3)));
    pollTimer = setTimeout(poll, ms);
  }

  // The reply being written, a few times a second while there is one.
  function scheduleLive(ms) {
    clearTimeout(liveTimer);
    if (!connected || document.hidden || !(sending || replying)) return;
    liveTimer = setTimeout(pollLive, ms === undefined ? 250 : ms);
  }
  async function pollLive() {
    if (livePolling || !token) return;
    livePolling = true;
    try {
      const res = await api('/api/mobile/live', { timeout: 6000 });
      if (res.ok) onLive(await res.json());
    } catch { /* the chat poll reports trouble */ } finally {
      livePolling = false;
      scheduleLive();
    }
  }
  function onLive(d) {
    if (!d || !d.replying) {
      // Over: the chat brings the finished message (if send() isn't already).
      if (replying && !sending) { replying = false; poll(); }
      return;
    }
    if (!replying) { replying = true; refreshStatus(); }
    if (d.seq !== liveSeq) {
      liveSeq = d.seq;
      liveMood = '';
      if (!sending) landed = false;
    }
    if (d.mood && d.mood !== liveMood) liveMood = d.mood;
    const text = String(d.text || '');
    if (d.kind === 'redo' && d.target) {
      if (!redoing) { redoing = d.target; startReveal(d.target, '', 'live'); render(); }
      if (reveal.id === d.target && reveal.open && text) feedLive(text);
      const row = inner.querySelector(`.row[data-id="${CSS.escape(d.target)}"] .face`);
      setFace(row, liveMood || 'thinking');
      return;
    }
    if (!streamRow) render();
    if (reveal.id === 'live' && text) {
      if (!reveal.target) sound.writing();
      feedLive(text);
    }
    if (streamRow) setFace(streamRow.querySelector('.face'), liveMood || 'thinking');
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && connected) { poll(); scheduleLive(0); }
    else { clearTimeout(pollTimer); clearTimeout(liveTimer); }
  });
  window.addEventListener('online', () => { if (connected) poll(); });

  function showPair() {
    showScreen('📱', t('pair_title'), standalone ? t('pair_app_body') : t('pair_body'));
    // The installed app, or an Android browser that doesn't have the key
    // (the page was first opened inside another app): paste the link.
    $('paste').hidden = !(standalone || isAndroid);
  }
  function badToken() {
    store.del(K.token);
    token = '';
    closeSheet(true);
    showScreen('🔑', t('bad_title'), t('bad_body'));
  }
  function accessOff() {
    closeSheet(true);
    showScreen('📵', t('off_title'), t('off_body'), t('retry'), start);
  }

  // ── Sending ─────────────────────────────────────────────────────────
  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 150) + 'px';
    input.style.overflowY = input.scrollHeight > 150 ? 'auto' : 'hidden';
    updateSend();
  }
  // Nothing written: the button turns into "carry on" (the companion goes on
  // by herself), like the PC's ✨. In the everyday chat only once you've
  // said something; in a story always.
  function canCarryOn() {
    return connected && (!!companion.story || messages.some((m) => m.role === 'user'));
  }
  function updateSend() {
    const empty = !input.value.trim() && !attachment;
    sendBtn.disabled = sending || (empty && !canCarryOn());
    sendBtn.classList.toggle('carry', empty);
    sendBtn.setAttribute('aria-label', empty ? t('carry_on', { name: companion.name }) : t('send'));
  }
  input.addEventListener('input', () => {
    autosize();
    store.set(K.draft, input.value);
  });
  // A finger on the button must not take the focus off the box (the
  // keyboard would close and reopen on every message). Not for "carry on":
  // there is nothing to type, so the keyboard stays closed (send() lets go
  // of the box).
  const keepBox = (e) => { if (!sendBtn.classList.contains('carry')) e.preventDefault(); };
  sendBtn.addEventListener('pointerdown', keepBox);
  sendBtn.addEventListener('mousedown', keepBox);
  sendBtn.addEventListener('click', send);
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  input.addEventListener('keydown', (e) => {
    // Japanese/Korean/Chinese keyboards confirm a word with Enter: never send then.
    if (e.isComposing || e.keyCode === 229) return;
    // With a real keyboard Enter sends (Shift+Enter: new line); on a phone
    // Enter is a new line and the button sends.
    if (finePointer && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Enter on an empty box does nothing: carrying on is the button's.
      if (input.value.trim() || attachment) send();
    }
  });

  async function send() {
    const text = input.value.trim();
    const image = attachment;
    if (sending) return;
    const carryOn = !text && !image;
    if (carryOn && !canCarryOn()) return;
    if (text.length > 4096) { toast(t('err_long')); return; }
    if (image && options && options.vision === false) { toast(t('needs_vision')); return; }
    sending = true;
    // Carrying on needs no keyboard: an empty box that kept the focus (the
    // keyboard hidden with the back button) would bring it up again.
    if (carryOn) input.blur();
    buzz();
    sound.send();
    justSent = !carryOn;
    pending = carryOn ? null : { text, image, at: new Date().toISOString() };
    if (!carryOn) {
      input.value = '';
      store.del(K.draft);
      setAttachment('');
    }
    autosize();
    liveMood = '';
    streamRow = null;
    landed = false;
    startReveal('live', '', 'live');
    render({ forceBottom: true });
    refreshStatus();
    schedule();
    scheduleLive(450);
    let error = '';
    try {
      const body = carryOn ? { continue: true } : { message: text };
      if (image) body.image = image;
      const res = await api('/api/mobile/send', { method: 'POST', body, timeout: 200000 });
      let data = {};
      try { data = await res.json(); } catch { /* not json */ }
      if (res.status === 401) { sending = false; pending = null; return badToken(); }
      if (res.status === 404) { sending = false; pending = null; return accessOff(); }
      if (!res.ok || !data.ok) {
        const code = data.error || '';
        error = code === 'busy' ? 'err_busy'
          : code === 'trial_over' ? 'err_trial'
          : code === 'access_required' ? 'err_access'
          : code === 'message_too_long' ? 'err_long'
          : code === 'needs_vision' ? 'needs_vision'
          // A PC with an older Ashley doesn't know "carry on" yet.
          : carryOn && code === 'empty_message' ? 'err_old_pc'
          : 'err_reply';
      }
    } catch (e) {
      error = 'err_network';
    }
    sending = false;
    if (error) {
      pending = null;
      streamRow = null;
      if (reveal.id === 'live') stopReveal();
      // The words go back where they were, unless something new was typed.
      if (!carryOn && !input.value.trim()) {
        input.value = text;
        store.set(K.draft, text);
      }
      if (image && !attachment) setAttachment(image);
      autosize();
      toast(t(error));
      render();
      refreshStatus();
      schedule();
      return;
    }
    await poll();
    // The chat may have brought the reply before this answer came back.
    if (streamRow) render();
    refreshStatus();
  }

  // ── Pictures ────────────────────────────────────────────────────────
  function setAttachment(dataUrl) {
    attachment = dataUrl || '';
    $('attach').hidden = !attachment;
    if (attachment) $('attach-img').src = attachment;
    $('pic-btn').classList.toggle('has', !!attachment);
    autosize();
  }
  async function shrink(file, maxSide) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      const scale = Math.min(1, (maxSide || 1280) / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      let q = 0.84;
      let data = canvas.toDataURL('image/jpeg', q);
      while (data.length > 560000 && q > 0.4) {
        q -= 0.12;
        data = canvas.toDataURL('image/jpeg', q);
      }
      return data.length <= 590000 ? data : '';
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  $('pic-btn').addEventListener('click', async () => {
    if (options === null) await loadOptions();
    if (options && options.vision === false) { toast(t('needs_vision')); return; }
    $('pic-input').click();
  });
  $('pic-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = await shrink(file);
      if (!data) throw new Error('too big');
      setAttachment(data);
    } catch {
      toast(t('pic_failed'));
    }
  });
  $('attach-x').addEventListener('click', () => setAttachment(''));

  // ── The phone's back button ─────────────────────────────────────────
  // An open menu or picture takes one step of history, so Back closes it
  // (or goes to the menu it came from) instead of leaving the page.
  let layerPushed = false;
  let poppingSelf = false;
  const layerOpen = () => !$('viewer').hidden || !$('sheet-wrap').hidden;
  function pushLayer() {
    if (layerPushed || poppingSelf) return;
    try { history.pushState({ ashleyLayer: 1 }, ''); layerPushed = true; } catch { /* ignore */ }
  }
  function dropLayer() {
    // Closed from the page itself: take its history step back out.
    if (!layerPushed || layerOpen()) return;
    layerPushed = false;
    poppingSelf = true;
    try { history.back(); } catch { poppingSelf = false; }
  }
  window.addEventListener('popstate', () => {
    if (poppingSelf) {
      poppingSelf = false;
      if (layerOpen()) pushLayer();
      return;
    }
    layerPushed = false;
    if (!$('viewer').hidden) { closeViewer(); }
    else if (!$('sheet-wrap').hidden) {
      if (sheetBack) { sheetBack(); return; }
      closeSheet();
    }
    if (layerOpen()) pushLayer();
  });

  // A picture in the chat opens big; a tap closes it.
  function openViewer(src) {
    $('viewer-img').src = src;
    const v = $('viewer');
    v.classList.remove('closing');
    v.hidden = false;
    pushLayer();
  }
  function closeViewer() {
    const v = $('viewer');
    if (v.hidden) return;
    v.classList.add('closing');
    setTimeout(() => { v.hidden = true; v.classList.remove('closing'); dropLayer(); }, 170);
  }
  $('viewer').addEventListener('click', closeViewer);

  // ── Sheets (menus that rise from the bottom) ────────────────────────
  // opts.back: what the ‹ button reopens (the menu this one came from).
  let sheetBack = null;
  function openSheet(title, build, opts) {
    const o = opts || {};
    const wasOpen = !$('sheet-wrap').hidden;
    sheetBack = o.back || null;
    $('sheet-title').textContent = title;
    const body = $('sheet-body');
    body.replaceChildren();
    build(body);
    body.classList.remove('slide');
    if (wasOpen) { void body.offsetWidth; body.classList.add('slide'); }
    body.scrollTop = 0;
    $('sheet-back').hidden = !sheetBack;
    document.querySelector('.sheet-head').classList.toggle('has-back', !!sheetBack);
    const wrap = $('sheet-wrap');
    wrap.classList.remove('closing');
    wrap.hidden = false;
    pushLayer();
  }
  function closeSheet(now) {
    const wrap = $('sheet-wrap');
    inner.querySelectorAll('.bubble.picked').forEach((b) => b.classList.remove('picked'));
    if (wrap.hidden) return;
    sheetBack = null;
    if (now) { wrap.hidden = true; dropLayer(); return; }
    wrap.classList.add('closing');
    setTimeout(() => {
      // Opened again meanwhile (one menu leading to another): leave it.
      if (!wrap.classList.contains('closing')) return;
      wrap.hidden = true;
      wrap.classList.remove('closing');
      dropLayer();
    }, 210);
  }
  $('sheet-close').addEventListener('click', () => closeSheet());
  $('sheet-backdrop').addEventListener('click', () => closeSheet());
  $('sheet-back').addEventListener('click', () => { if (sheetBack) sheetBack(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('viewer').hidden) closeViewer();
    else closeSheet();
  });
  // Swipe the sheet down to close it.
  (() => {
    const sheet = $('sheet');
    let y0 = null;
    let dy = 0;
    sheet.addEventListener('touchstart', (e) => {
      const body = $('sheet-body');
      if (body.scrollTop > 0 && body.contains(e.target)) { y0 = null; return; }
      if (e.target.closest && e.target.closest('textarea, input, .crop-stage')) { y0 = null; return; }
      y0 = e.touches[0].clientY;
      dy = 0;
    }, { passive: true });
    sheet.addEventListener('touchmove', (e) => {
      if (y0 === null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      sheet.style.transform = dy ? `translateY(${dy}px)` : '';
    }, { passive: true });
    sheet.addEventListener('touchend', () => {
      if (y0 === null) return;
      sheet.style.transform = '';
      if (dy > 90) closeSheet();
      y0 = null;
    });
  })();

  const ICONS = {
    copy: 'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
    pin: 'M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
    edit: 'M12 20h9M16.38 3.62a1 1 0 0 1 3 3L7.37 18.64a2 2 0 0 1-.86.5l-2.87.84a.5.5 0 0 1-.62-.62l.84-2.87a2 2 0 0 1 .5-.86z',
    redo: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
    rewind: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
    trash: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    book: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20',
    plus: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 7v6M9 10h6',
    card: 'M16 10h2M16 14h2M6.17 15a3 3 0 0 1 5.66 0M9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2 5h20v14H2z',
    user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    brain: 'M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18ZM12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z',
    sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
    off: 'M18.36 6.64A9 9 0 1 1 5.64 6.64M12 2v10',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    spark: 'M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z',
    check: 'M20 6 9 17l-5-5',
    speaker: 'M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5zM16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.8',
    stop: 'M6 6h12v12H6z',
    download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
    palette: 'M12 22a10 10 0 1 1 10-10c0 2.2-1.8 3.5-4 3.5h-2a2 2 0 0 0-1.6 3.2c.4.5.6 1 .6 1.5 0 1-.9 1.8-3 1.8zM7.5 11.5h.01M10.5 7.5h.01M15.5 7.5h.01M17.5 11.5h.01',
    image: 'M3 3h18v18H3zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21',
    face: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01',
  };
  function svg(name, size) {
    const s = size || 20;
    return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
  }
  function menuItem(icon, labelText, onClick, extra) {
    const o = extra || {};
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'menu-item' + (o.danger ? ' danger' : '') + (o.active ? ' active' : '');
    b.innerHTML = (o.lead || svg(icon)) + `<span class="grow"><span class="lab"></span>${o.sub ? '<span class="sub"></span>' : ''}</span>` + (o.active ? svg('check', 18) : '');
    b.querySelector('.lab').textContent = labelText;
    if (o.sub) b.querySelector('.sub').textContent = o.sub;
    b.addEventListener('click', onClick);
    if (o.delay) b.style.animationDelay = o.delay + 'ms';
    return b;
  }
  function menuLabel(text) {
    const el = document.createElement('div');
    el.className = 'menu-label';
    el.textContent = text;
    return el;
  }
  function menuSep() {
    const el = document.createElement('div');
    el.className = 'menu-sep';
    return el;
  }
  function busyOn(btn) {
    if (!btn.querySelector('.spin')) btn.insertAdjacentHTML('beforeend', '<span class="spin"></span>');
  }
  function confirmBox(text, okLabel, onOk, danger) {
    const box = document.createElement('div');
    box.className = 'confirm-box';
    const p = document.createElement('p');
    p.textContent = text;
    const row = document.createElement('div');
    row.className = 'row-btns';
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'ghost';
    no.textContent = t('cancel');
    no.addEventListener('click', () => closeSheet());
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'primary' + (danger ? ' danger-btn' : '');
    yes.textContent = okLabel;
    yes.addEventListener('click', async () => {
      yes.disabled = true;
      yes.innerHTML = '<span class="spin"></span>';
      await onOk();
    });
    row.append(no, yes);
    box.append(p, row);
    return box;
  }
  function footButtons(okLabel, onOk) {
    const foot = document.createElement('div');
    foot.className = 'sheet-foot';
    const no = document.createElement('button');
    no.type = 'button';
    no.className = 'ghost';
    no.textContent = t('cancel');
    no.addEventListener('click', () => closeSheet());
    const yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'primary';
    yes.textContent = okLabel;
    yes.addEventListener('click', async () => {
      yes.disabled = true;
      yes.innerHTML = '<span class="spin"></span>';
      await onOk(yes);
    });
    foot.append(no, yes);
    return foot;
  }
  function restoreBtn(btn, text) { btn.disabled = false; btn.textContent = text; }
  function errorText(code) {
    if (code === 'img_too_large' || code === 'img_not_image') return t(code);
    return t(code === 'busy' ? 'err_busy' : code === 'not_here' ? 'not_here' : code === 'full' ? 'pins_full' : 'failed');
  }

  // ── The message's options (the PC's message bar) ────────────────────
  async function messageOp(action, id, extra) {
    try {
      const res = await api('/api/mobile/message', {
        method: 'POST', body: Object.assign({ action, id }, extra || {}),
        timeout: action === 'regenerate' ? 200000 : 20000,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) { rev = ''; await poll(); return { ok: true }; }
      return { ok: false, error: data.error || 'failed' };
    } catch {
      return { ok: false, error: 'network' };
    }
  }

  function onBubbleTap(e, m) {
    const tgt = e.target;
    if (tgt.closest && tgt.closest('a')) return;
    if (tgt.tagName === 'IMG' && tgt.classList.contains('pic')) { openViewer(tgt.src); return; }
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    buzz();
    e.currentTarget.classList.add('picked');
    openMessageSheet(m);
  }

  function openMessageSheet(m) {
    const isLast = messages.length && messages[messages.length - 1].id === m.id;
    const canEdit = m.role === 'user' || m.id === lastAssistantId();
    const canRedo = m.id === regenerableId();
    openSheet(m.role === 'user' ? t('you') : companion.name, (body) => {
      const q = document.createElement('div');
      q.className = 'quote';
      const qt = document.createElement('span');
      qt.textContent = plain(m.content) || '📷';
      q.appendChild(qt);
      body.appendChild(q);
      const grid = document.createElement('div');
      grid.className = 'actions-grid';
      const act = (icon, lab, run, danger) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'act-btn' + (danger ? ' danger' : '');
        b.innerHTML = svg(icon, 22) + '<span></span>';
        b.querySelector('span').textContent = lab;
        b.addEventListener('click', run);
        grid.appendChild(b);
      };
      if (canSpeak && m.role === 'assistant' && speakText(m.content)) {
        const on = speakingId === m.id;
        act(on ? 'stop' : 'speaker', t(on ? 'listen_stop' : 'listen'), () => {
          if (on) stopSpeaking(); else speak(m);
          closeSheet();
        });
      }
      act('copy', t('copy'), async () => {
        try { await navigator.clipboard.writeText(plain(m.content)); toast(t('copied')); } catch { toast(t('failed')); }
        closeSheet();
      });
      const isPinned = pins.has(m.id);
      act('pin', isPinned ? t('unpin') : t('pin'), async () => {
        closeSheet();
        const r = await messageOp('pin', m.id);
        toast(r.ok ? t(isPinned ? 'unpinned' : 'pinned') : errorText(r.error));
      });
      if (canEdit) act('edit', t('edit'), () => openEditSheet(m));
      if (canRedo) act('redo', t('redo'), async () => {
        closeSheet();
        replying = true;
        redoing = m.id;
        liveMood = '';
        startReveal(m.id, '', 'live');
        render();
        refreshStatus();
        scheduleLive(450);
        const r = await messageOp('regenerate', m.id);
        replying = false;
        if (!r.ok) {
          redoing = '';
          stopReveal();
          toast(errorText(r.error));
        }
        render();
        refreshStatus();
      });
      if (!isLast) act('rewind', t('rewind'), () => {
        grid.replaceWith(confirmBox(t('rewind_q'), t('rewind'), async () => {
          const r = await messageOp('rewind', m.id);
          closeSheet();
          if (r.ok) {
            toast(t('rewound'), { label: t('undo'), run: async () => {
              const u = await messageOp('undo_rewind', '');
              if (!u.ok) toast(errorText(u.error));
            } });
          } else toast(errorText(r.error));
        }));
      });
      act('trash', t('delete'), () => {
        grid.replaceWith(confirmBox(t('delete_q'), t('delete'), async () => {
          const r = await messageOp('delete', m.id);
          closeSheet();
          toast(r.ok ? t('deleted') : errorText(r.error));
        }, true));
      }, true);
      body.appendChild(grid);
    });
  }

  function openEditSheet(m) {
    openSheet(t('edit_title'), (body) => {
      const tf = textField('', m.content || '', { rows: 6 });
      body.appendChild(tf.field);
      body.appendChild(footButtons(t('save'), async (btn) => {
        const text = tf.el.value.trim();
        if (!text) { restoreBtn(btn, t('save')); return; }
        const r = await messageOp('edit', m.id, { text });
        if (r.ok) { closeSheet(); toast(t('saved')); } else { toast(errorText(r.error)); restoreBtn(btn, t('save')); }
      }));
      setTimeout(() => { tf.el.focus(); tf.el.setSelectionRange(tf.el.value.length, tf.el.value.length); }, 280);
    }, { back: () => openMessageSheet(m) });
  }

  // ── Requests the PC carries out (companion, story, sheet, settings) ─
  async function command(action, args) {
    try {
      const res = await api('/api/mobile/command', { method: 'POST', body: Object.assign({ action }, args || {}) });
      if (!res.ok) return { ok: false, error: 'failed' };
      const { id } = await res.json();
      return await waitCommand(id);
    } catch {
      return { ok: false, error: 'network' };
    }
  }
  // The PC window does a request within a second or so; its answer.
  async function waitCommand(id) {
    try {
      const t0 = Date.now();
      while (Date.now() - t0 < 30000) {
        await sleep(450);
        const r = await api('/api/mobile/command?id=' + encodeURIComponent(id), { timeout: 8000 });
        const d = await r.json();
        if (d.done) {
          options = null;
          rev = '';
          await poll();
          return d;
        }
      }
      return { ok: false, error: 'timeout' };
    } catch {
      return { ok: false, error: 'network' };
    }
  }
  async function loadOptions() {
    try {
      const res = await api('/api/mobile/options', { timeout: 12000 });
      if (res.ok) options = await res.json();
    } catch { /* keep the last */ }
    return options;
  }
  async function withOptions(title, back, build) {
    openSheet(title, (body) => {
      const m = document.createElement('div');
      m.className = 'muted';
      m.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      body.appendChild(m);
    }, { back });
    await loadOptions();
    build();
  }

  // Installing the page as an app: its own icon, full screen, no browser
  // bar. Android/Chrome asks with its own window (beforeinstallprompt); an
  // iPhone adds it from Safari's Share menu. The installed app on an iPhone
  // keeps its own data apart from Safari, so it connects with the link.
  const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
    || window.navigator.standalone === true;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  // Some browsers (older Chrome, Samsung Internet) only offer installing a
  // page with a service worker. Ours keeps nothing (sw.js); not on the PC's
  // tunnel, whose address changes.
  if ('serviceWorker' in navigator && !onTunnel) {
    navigator.serviceWorker.register('/m/sw.js', { scope: '/m/' }).catch(() => { /* not needed to chat */ });
  }
  // A page opened from the camera or Google often sits inside that app,
  // where nothing can be installed: this opens it in Chrome itself.
  function openInChrome() {
    location.href = 'intent://' + location.host + location.pathname
      + '#Intent;scheme=https;package=com.android.chrome;end';
  }
  function pairingLink() {
    const p = new URLSearchParams();
    if (relay) p.set('r', relay);
    p.set('k', token);
    if (server) p.set('s', server);
    return location.origin + location.pathname + '#' + p.toString();
  }
  function openInstall(back) {
    openSheet(t('install'), (body) => {
      const say = (text) => {
        const el = document.createElement('p');
        el.className = 'install-text';
        el.textContent = text;
        body.appendChild(el);
      };
      const button = (label, cls, fn) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls + ' wide';
        b.textContent = label;
        b.addEventListener('click', fn);
        body.appendChild(b);
      };
      const copyLink = async () => {
        try { await navigator.clipboard.writeText(pairingLink()); toast(t('link_copied')); } catch { toast(t('failed')); }
      };
      if (installPrompt) {
        say(t('install_ready'));
        button(t('install_btn'), 'primary', installApp);
      } else if (isIOS) {
        say(t('install_ios'));
        button(t('copy_link'), 'primary', copyLink);
      } else if (isAndroid) {
        say(t('install_android'));
        button(t('open_chrome'), 'primary', openInChrome);
        button(t('copy_link'), 'ghost', copyLink);
      } else {
        say(t('install_other'));
        button(t('copy_link'), 'ghost', copyLink);
      }
    }, { back });
  }
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
  window.addEventListener('appinstalled', () => { installPrompt = null; });
  async function installApp() {
    const p = installPrompt;
    closeSheet();
    if (!p) return;
    installPrompt = null;
    try { await p.prompt(); } catch { /* dismissed */ }
  }

  function openMainMenu() {
    openSheet(companion.name, (body) => {
      // In a story: leave it from here (the pill under the name already
      // says it's a story, so there's no bar taking room above the chat).
      if (companion.story) {
        body.appendChild(menuItem('book', t('leave_story_full'), leaveStory, { sub: '📖 ' + companion.story }));
      }
      const items = [
        ['users', t('companions'), openCompanions],
        ['book', t('stories'), openStories],
      ];
      if (!companion.story) items.push(['plus', t('new_chat'), openNewChat]);
      items.push(['card', t('profile'), openProfile], ['user', t('you'), openYou],
        ['brain', t('memories'), openMemories], ['palette', t('appearance'), openLook],
        ['sliders', t('settings'), openSettings]);
      if (!standalone) items.push(['download', t('install'), openInstall]);
      items.forEach(([icon, lab, fn], i) => body.appendChild(menuItem(icon, lab, () => fn(openMainMenu), { delay: i * 25 })));
      body.appendChild(menuSep());
      body.appendChild(menuItem('off', t('forget'), () => {
        body.replaceChildren(confirmBox(t('forget_confirm'), t('forget'), async () => {
          closeSheet(true);
          for (const k of [K.token, K.chat, K.relay, K.server]) store.del(k);
          imgStore.clear();
          token = '';
          relay = '';
          connected = false;
          clearTimeout(pollTimer);
          showPair();
        }, true));
      }, { danger: true, delay: items.length * 25 }));
    });
  }
  $('menu-btn').addEventListener('click', () => { buzz(); openMainMenu(); });
  $('who').addEventListener('click', () => { if (connected) { buzz(); openCompanions(null); } });
  async function leaveStory() {
    closeSheet();
    const r = await command('story_leave', {});
    if (!r.ok) toast(errorText(r.error));
  }

  // Every companion's little picture for the list: the copy kept on the
  // phone first, then the PC's (once per visit, in case it changed).
  const listAvatars = new Map();
  async function fillListAvatar(el) {
    const key = el.dataset.av;
    const show = (url) => {
      if (!url || !el.isConnected) return;
      el.style.backgroundImage = `url("${url}")`;
      el.classList.add('has-img');
    };
    if (listAvatars.has(key)) { show(listAvatars.get(key)); return; }
    const kept = await imgStore.get('a:' + key);
    if (kept) show(URL.createObjectURL(kept));
    try {
      const res = await api('/api/mobile/avatar?key=' + encodeURIComponent(key), { timeout: 15000 });
      if (!res.ok) { listAvatars.set(key, ''); return; }
      const blob = await res.blob();
      imgStore.put('a:' + key, blob);
      const url = URL.createObjectURL(blob);
      listAvatars.set(key, url);
      show(url);
    } catch { /* keep what is there */ }
  }

  function openCompanions(back) {
    withOptions(t('companions'), back, () => {
      openSheet(t('companions'), (body) => {
        ((options && options.companions) || []).forEach((c, i) => {
          const lead = `<span class="initial" data-av="${esc(c.key)}">${esc((c.name || '?').charAt(0).toUpperCase())}</span>`;
          body.appendChild(menuItem('user', c.name, async (e) => {
            if (c.active) { closeSheet(); return; }
            busyOn(e.currentTarget);
            const r = await command('companion', { mode: c.mode, slot: c.slot });
            closeSheet();
            if (!r.ok) toast(errorText(r.error));
          }, { lead, active: c.active, delay: i * 30 }));
        });
        body.appendChild(menuSep());
        body.appendChild(menuItem('book', t('stories'), () => openStories(() => openCompanions(back))));
        body.querySelectorAll('[data-av]').forEach(fillListAvatar);
      }, { back });
    });
  }

  function openStories(back) {
    withOptions(t('stories'), back, () => {
      const st = (options && options.stories) || { saves: [], ready: [], open: false };
      openSheet(t('stories'), (body) => {
        body.appendChild(menuItem('chat', t('normal_chat'), async (e) => {
          if (!st.open) { closeSheet(); return; }
          busyOn(e.currentTarget);
          const r = await command('story_leave', {});
          closeSheet();
          if (!r.ok) toast(errorText(r.error));
        }, { sub: t('normal_chat_sub'), active: !st.open }));
        body.appendChild(menuLabel(t('saved_stories')));
        if (!st.saves.length) {
          const m = document.createElement('div');
          m.className = 'muted';
          m.textContent = t('no_stories');
          body.appendChild(m);
        }
        st.saves.forEach((s, i) => body.appendChild(menuItem('book', s.title || '…', async (e) => {
          if (s.open) { closeSheet(); return; }
          busyOn(e.currentTarget);
          const r = await command('story_open', { id: s.id });
          closeSheet();
          if (!r.ok) toast(errorText(r.error));
        }, { sub: s.when || '', active: s.open, delay: i * 25 })));
        // Your own scenes (made here or on the PC): a new one, or play/edit/delete.
        const L = st.labels || {};
        const reopen = () => openStories(back);
        body.appendChild(menuLabel(L.rp_my_heading || ''));
        body.appendChild(menuItem('plus', L.rp_my_new || '+', () => openSceneEditor(null, st, reopen),
          { sub: L.rp_my_hint || '' }));
        (st.mine || []).forEach((sc, i) => body.appendChild(menuItem('spark', sc.title,
          () => openMyScene(sc, st, reopen), { sub: sc.tone || '', delay: i * 25 })));
        if (st.ready.length) body.appendChild(menuLabel(t('ready_scenes')));
        st.ready.forEach((s, i) => body.appendChild(menuItem('spark', s.title, async (e) => {
          busyOn(e.currentTarget);
          const r = await command('ready_scene', { id: s.id });
          closeSheet();
          toast(r.ok ? t('scene_starting') : errorText(r.error));
        }, { sub: s.desc, delay: i * 25 })));
      }, { back });
    });
  }

  // A scene of yours: play it (a new story, like the ready ones), change it
  // or delete it. The PC's own words label everything (options.stories.labels).
  function openMyScene(scene, st, back) {
    const L = st.labels || {};
    openSheet(scene.title, (body) => {
      body.appendChild(menuItem('spark', L.rp_ready_play || '▶', async (e) => {
        busyOn(e.currentTarget);
        const r = await command('ready_scene', { id: scene.id });
        closeSheet();
        toast(r.ok ? t('scene_starting') : errorText(r.error));
      }, { sub: scene.tone || '' }));
      body.appendChild(menuItem('edit', L.rp_edit || '✎', () => openSceneEditor(scene, st, back)));
      body.appendChild(menuItem('trash', L.rp_delete || '🗑', () => {
        openSheet(scene.title, (box) => {
          box.appendChild(confirmBox(L.rp_my_delete_confirm || '?', L.rp_delete || '🗑', async () => {
            if (await sceneOp({ op: 'delete', id: scene.id }, L)) { options = null; back(); }
            else closeSheet();
          }, true));
        }, { back: () => openMyScene(scene, st, back) });
      }, { danger: true }));
    }, { back });
  }
  function openSceneEditor(scene, st, back) {
    const L = st.labels || {};
    const sc = scene || {};
    openSheet(scene ? scene.title : (L.rp_my_new || ''), (body) => {
      const hint = document.createElement('div');
      hint.className = 'pics-hint';
      hint.textContent = L.rp_my_form_hint || '';
      body.appendChild(hint);
      const fields = {};
      const add = (key, lab, o) => { const tf = textField(lab, sc[key], o); fields[key] = tf.el; body.appendChild(tf.field); };
      add('title', L.rp_f_title, { single: true, max: 80 });
      add('scenario', L.rp_f_scenario, { rows: 5, max: 2500, hint: L.rp_f_scenario_ph });
      add('goal', L.rp_f_goal, { single: true, max: 500, hint: L.rp_f_goal_ph });
      add('tone', L.rp_f_tone, { single: true, max: 200, hint: L.rp_f_tone_ph });
      add('user_name', L.rp_f_user_name, { single: true, max: 60 });
      add('user_persona', L.rp_f_user_persona, { rows: 2, max: 1000 });
      add('opening', L.rp_f_opening, { rows: 3, max: 2500, hint: L.rp_f_opening_ph });
      add('author_note', L.rp_f_note, { single: true, max: 500, hint: L.rp_f_note_ph });
      const choice = { place: sc.place || '', time: sc.time || 'day',
                       narration: sc.narration || 'third', length: sc.length || 'medium' };
      const group = (lab, key, items) => {
        body.appendChild(menuLabel(lab || ''));
        const row = document.createElement('div');
        row.className = 'chip-row';
        items.forEach(([value, text]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'font-chip' + (choice[key] === value ? ' on' : '');
          b.textContent = text || value;
          b.addEventListener('click', () => {
            choice[key] = value;
            row.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          });
          row.appendChild(b);
        });
        body.appendChild(row);
      };
      group(L.rp_f_place, 'place', [['', L.rp_place_none]].concat((st.places || []).map((p) => [p.id, p.name])));
      group(L.rp_f_time, 'time', [['day', L.rp_time_day], ['night', L.rp_time_night]]);
      group(L.rp_f_narration, 'narration', [['third', L.rp_narr_third], ['first', L.rp_narr_first]]);
      group(L.rp_f_length, 'length', [['short', L.rp_len_short], ['medium', L.rp_len_medium], ['long', L.rp_len_long]]);
      const saveLabel = L.rp_my_save || t('save');
      body.appendChild(footButtons(saveLabel, async (btn) => {
        const data = Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, el.value]));
        Object.assign(data, choice);
        if (!data.title.trim()) { toast(L.rp_error_title || t('failed')); restoreBtn(btn, saveLabel); return; }
        if (await sceneOp({ op: 'save', id: sc.id || '', fields: data }, L)) {
          toast(t('saved'));
          options = null;
          back();
        } else restoreBtn(btn, saveLabel);
      }));
    }, { back });
  }
  async function sceneOp(body, L) {
    try {
      const res = await api('/api/mobile/my_scene', { method: 'POST', body, timeout: 15000 });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) return true;
      toast(d.error === 'full' ? (L.rp_my_error_full || t('failed'))
        : d.error === 'title' ? (L.rp_error_title || t('failed')) : t('failed'));
    } catch { toast(t('failed')); }
    return false;
  }

  function openNewChat(back) {
    openSheet(t('new_chat'), (body) => {
      body.appendChild(confirmBox(t('new_chat_q', { name: companion.name }), t('new_chat'), async () => {
        const r = await command('new_chat', {});
        closeSheet();
        if (r.ok) toast(t('new_chat_done'));
        else toast(errorText(r.error));
      }));
    }, { back });
  }

  function textField(labelText, value, opts) {
    const o = opts || {};
    const field = document.createElement('label');
    field.className = 'field';
    if (labelText) {
      const span = document.createElement('span');
      span.textContent = labelText;
      field.appendChild(span);
    }
    const el = document.createElement(o.single ? 'input' : 'textarea');
    if (!o.single) el.rows = o.rows || 4;
    el.value = value || '';
    if (o.max) el.maxLength = o.max;
    field.appendChild(el);
    if (o.hint) {
      const small = document.createElement('small');
      small.textContent = o.hint;
      field.appendChild(small);
    }
    if (!o.single) {
      const fit = () => { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 420) + 'px'; };
      el.addEventListener('input', fit);
      setTimeout(fit, 0);
    }
    return { field, el };
  }

  // The character's picture at the top of their sheet, big; the faces below
  // it show each expression they have (a tap shows it big, a tap on the
  // picture opens it full screen).
  function profileHero(moods) {
    const box = document.createElement('div');
    box.className = 'hero';
    const pic = document.createElement('button');
    pic.type = 'button';
    pic.className = 'hero-pic';
    const a = document.createElement('img');
    const b = document.createElement('img');
    a.alt = b.alt = '';
    pic.append(a, b);
    box.appendChild(pic);
    let front = a;
    let current = '';
    const strip = document.createElement('div');
    strip.className = 'mood-strip';
    const show = async (mood) => {
      current = mood;
      strip.querySelectorAll('.mood-dot').forEach((d) => d.classList.toggle('on', d.dataset.mood === mood));
      const url = await portraitUrl(mood);
      if (current !== mood || !url) return;
      const back = front === a ? b : a;
      back.onload = () => { back.classList.add('on'); front.classList.remove('on'); front = back; };
      back.src = url;
    };
    pic.addEventListener('click', () => { if (front.src) openViewer(front.src); });
    const list = moods.length ? moods : ['default'];
    if (list.length > 1) {
      const lab = document.createElement('div');
      lab.className = 'menu-label';
      lab.textContent = t('expressions');
      list.forEach((mood, i) => {
        const d = document.createElement('button');
        d.type = 'button';
        d.className = 'mood-dot';
        d.style.animationDelay = (i * 28) + 'ms';
        paintFace(d, mood);
        d.addEventListener('click', () => { buzz(); show(mood); });
        strip.appendChild(d);
      });
      box.append(lab, strip);
    }
    show(list[0]);
    return box;
  }

  function openProfile(back) {
    withOptions(t('profile'), back, () => {
      const p = (options && options.profile) || {};
      openSheet(t('profile'), (body) => {
        body.appendChild(profileHero(p.moods || []));
        if (p.custom && p.images) body.appendChild(moodPictures(p.images, back));
        else if (!p.custom) body.appendChild(faceList(['avatar'].concat(p.moods || []), back));
        const inputs = {};
        if (p.custom) {
          const f = p.fields || {};
          const add = (key, lab, o) => { const tf = textField(lab, f[key], o); inputs[key] = tf.el; body.appendChild(tf.field); };
          add('name', t('f_name'), { single: true, max: 80 });
          add('story', t('f_story'), { rows: 5 });
          add('behavior', t('f_behavior'), { rows: 5 });
          add('relationship', t('f_relationship'), { rows: 3 });
          add('extra', t('f_extra'), { rows: 3 });
          add('examples', t('f_examples'), { rows: 4 });
        } else {
          const tf = textField(t('personality'), p.personality, { rows: 6, hint: t('personality_hint') });
          inputs.personality = tf.el;
          body.appendChild(tf.field);
        }
        body.appendChild(footButtons(t('save'), async (btn) => {
          const args = p.custom
            ? { fields: Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value])) }
            : { personality: inputs.personality.value };
          const r = await command('profile', args);
          if (r.ok) { closeSheet(); toast(t('saved')); } else { toast(errorText(r.error)); restoreBtn(btn, t('save')); }
        }));
      }, { back });
    });
  }

  // The pictures the PC's editor has for this character (the small avatar,
  // then one per mood), changed or removed from the phone. The PC window
  // sets them with its own handler, so both show the same.
  function moodPictures(has, back) {
    const box = document.createElement('div');
    box.className = 'pics';
    const labels = (options && options.image_labels) || {};
    box.appendChild(menuLabel(t('mood_pics')));
    const hint = document.createElement('div');
    hint.className = 'pics-hint';
    hint.textContent = t('mood_pics_hint');
    const grid = document.createElement('div');
    grid.className = 'pic-grid';
    Object.keys(has).forEach((key, i) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'pic-tile' + (has[key] ? '' : ' empty');
      tile.style.animationDelay = (i * 24) + 'ms';
      const face = document.createElement('div');
      face.className = 'pic-face';
      if (has[key]) paintFace(face, key);
      else face.textContent = '+';
      const name = document.createElement('span');
      name.className = 'pic-name';
      name.textContent = labels[key] || key;
      tile.append(face, name);
      tile.addEventListener('click', () => moodPictureMenu(key, !!has[key], labels[key] || key, back));
      grid.appendChild(tile);
    });
    box.append(hint, grid);
    return box;
  }
  // Ashley's pictures are her own: on her sheet each face can only be framed.
  function faceList(moods, back) {
    const box = document.createElement('div');
    box.className = 'pics';
    const labels = (options && options.image_labels) || {};
    const reopen = () => openProfile(back);
    box.appendChild(menuLabel(t('faces_title')));
    const hint = document.createElement('div');
    hint.className = 'pics-hint';
    hint.textContent = t('faces_hint');
    const grid = document.createElement('div');
    grid.className = 'pic-grid';
    moods.forEach((key, i) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'pic-tile';
      tile.style.animationDelay = (i * 24) + 'ms';
      const face = document.createElement('div');
      face.className = 'pic-face';
      paintFace(face, key);
      const name = document.createElement('span');
      name.className = 'pic-name';
      name.textContent = labels[key] || key;
      tile.append(face, name);
      tile.addEventListener('click', () => openFaceEditor(key, labels[key] || key, reopen));
      grid.appendChild(tile);
    });
    box.append(hint, grid);
    return box;
  }

  // ── The little face next to the messages, framed by hand ────────────
  // The circle is the part of the picture the phone shows next to each
  // reply: drag it, zoom out to fit more of the face (or in), and see it at
  // the size it has in the chat. Only the phone uses it.
  const CROP_MIN = 0.15;
  function openFaceEditor(mood, label, back) {
    openSheet(label, (body) => {
      const hint = document.createElement('div');
      hint.className = 'pics-hint';
      hint.textContent = t('crop_hint');
      const stage = document.createElement('div');
      stage.className = 'crop-stage loading';
      const img = document.createElement('img');
      img.className = 'crop-img';
      img.alt = '';
      img.draggable = false;
      const shade = document.createElement('div');
      shade.className = 'crop-shade';
      const ring = document.createElement('div');
      ring.className = 'crop-ring';
      stage.append(img, shade, ring);
      const previews = document.createElement('div');
      previews.className = 'crop-previews';
      const big = document.createElement('div');
      big.className = 'crop-prev big';
      const small = document.createElement('div');
      small.className = 'crop-prev small';
      const cap = document.createElement('span');
      cap.className = 'crop-cap';
      cap.textContent = t('in_chat');
      previews.append(big, small, cap);
      const row = document.createElement('div');
      row.className = 'slider-row';
      row.innerHTML = '<div class="slider-head"><span class="lab"></span><span class="val"></span></div>';
      row.querySelector('.lab').textContent = t('zoom');
      const val = row.querySelector('.val');
      const range = document.createElement('input');
      range.type = 'range';
      range.min = '1';
      range.max = String(Math.floor(100 / CROP_MIN) / 100);
      range.step = '0.01';
      row.appendChild(range);
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'ghost wide';
      reset.textContent = t('reset_face');
      body.append(hint, stage, previews, row, reset);

      let crop = null;
      let W = 0;
      let H = 0;
      let k = 1;
      const clampCrop = () => {
        crop.s = Math.min(1, Math.max(CROP_MIN, crop.s));
        const side = crop.s * Math.min(W, H);
        const left = Math.min(Math.max(0, crop.cx * W - side / 2), W - side);
        const top = Math.min(Math.max(0, crop.cy * H - side / 2), H - side);
        crop.cx = (left + side / 2) / W;
        crop.cy = (top + side / 2) / H;
        return { side, left, top };
      };
      const layout = () => {
        if (!crop || !W || !img.naturalWidth || !stage.isConnected) return;
        const { side, left, top } = clampCrop();
        const sr = stage.getBoundingClientRect();
        const ir = img.getBoundingClientRect();
        k = ir.width / W;
        const rx = ir.left - sr.left + left * k;
        const ry = ir.top - sr.top + top * k;
        const rr = side * k / 2;
        ring.style.left = rx + 'px';
        ring.style.top = ry + 'px';
        ring.style.width = ring.style.height = (rr * 2) + 'px';
        // Everything outside the circle a little darker: what's in is what shows.
        shade.style.background = `radial-gradient(circle ${rr}px at ${rx + rr}px ${ry + rr}px, transparent ${Math.max(0, rr - 0.5)}px, rgba(0, 0, 0, .55) ${rr + 0.5}px)`;
        [big, small].forEach((el) => {
          const scale = el.clientWidth / side;
          el.style.backgroundImage = `url("${img.src}")`;
          el.style.backgroundSize = `${W * scale}px ${H * scale}px`;
          el.style.backgroundPosition = `${-left * scale}px ${-top * scale}px`;
        });
        range.value = String(1 / crop.s);
        range.style.setProperty('--p', ((1 / crop.s - 1) / (Number(range.max) - 1) * 100) + '%');
        val.textContent = Math.round(100 / crop.s) + '%';
      };
      range.addEventListener('input', () => {
        if (!crop) return;
        crop.s = 1 / Number(range.value);
        layout();
      });
      // One finger moves the circle, two pinch it bigger or smaller.
      const pts = new Map();
      let pinchFrom = 0;
      let sFrom = 0;
      const spread = () => {
        const [a, b] = [...pts.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      stage.addEventListener('pointerdown', (e) => {
        if (!crop) return;
        try { stage.setPointerCapture(e.pointerId); } catch { /* fine */ }
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 2) { pinchFrom = spread(); sFrom = crop.s; }
      });
      stage.addEventListener('pointermove', (e) => {
        const prev = pts.get(e.pointerId);
        if (!prev || !crop) return;
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 1) {
          crop.cx += (e.clientX - prev.x) / (k * W);
          crop.cy += (e.clientY - prev.y) / (k * H);
        } else if (pts.size === 2 && pinchFrom) {
          crop.s = sFrom * pinchFrom / Math.max(1, spread());
        }
        layout();
      });
      const lift = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinchFrom = 0; };
      stage.addEventListener('pointerup', lift);
      stage.addEventListener('pointercancel', lift);
      stage.addEventListener('wheel', (e) => {
        if (!crop) return;
        e.preventDefault();
        crop.s *= e.deltaY > 0 ? 1.06 : 1 / 1.06;
        layout();
      }, { passive: false });

      const done = async () => {
        rev = '';
        await poll();
        if (back) back(); else closeSheet();
      };
      reset.addEventListener('click', async () => {
        reset.disabled = true;
        try {
          const res = await api('/api/mobile/face_crop', { method: 'POST', body: { mood, reset: true }, timeout: 15000 });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.ok) { toast(errorText(d.error)); reset.disabled = false; return; }
          toast(t('saved'));
          await done();
        } catch { toast(t('failed')); reset.disabled = false; }
      });
      body.appendChild(footButtons(t('save'), async (btn) => {
        if (!crop) { restoreBtn(btn, t('save')); return; }
        try {
          const res = await api('/api/mobile/face_crop', {
            method: 'POST', body: { mood, cx: crop.cx, cy: crop.cy, s: crop.s }, timeout: 15000,
          });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.ok) { toast(errorText(d.error)); restoreBtn(btn, t('save')); return; }
          toast(t('saved'));
          await done();
        } catch { toast(t('failed')); restoreBtn(btn, t('save')); }
      }));

      (async () => {
        try {
          const res = await api('/api/mobile/face_crop?mood=' + encodeURIComponent(mood), { timeout: 15000 });
          const d = await res.json().catch(() => ({}));
          if (!res.ok || !d.ok) { toast(t('failed')); return; }
          W = d.w;
          H = d.h;
          crop = { cx: d.cx, cy: d.cy, s: d.s };
          const url = await portraitUrl(mood);
          if (!url) { toast(t('failed')); return; }
          img.onload = () => { stage.classList.remove('loading'); layout(); };
          img.src = url;
        } catch { toast(t('failed')); }
      })();
      window.addEventListener('resize', layout);
    }, { back });
  }

  function moodPictureMenu(key, isSet, label, back) {
    const reopen = () => openProfile(back);
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/*';
    file.hidden = true;
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      file.value = '';
      if (f) saveMoodPicture(key, f, reopen);
    });
    openSheet(label, (body) => {
      body.appendChild(menuItem('image', t('pick_image'), () => file.click()));
      if (isSet) body.appendChild(menuItem('face', t('adjust_face'), () => openFaceEditor(key, label, reopen)));
      if (isSet) {
        body.appendChild(menuItem('trash', t('remove_image'), () => saveMoodPicture(key, null, reopen), { danger: true }));
      }
      body.appendChild(file);
    }, { back: reopen });
  }
  // A character's picture keeps its see-through parts (a cut-out figure) as a
  // PNG; anything else goes as a JPEG. Long side at most 1600 px.
  async function shrinkMoodPicture(f) {
    const url = URL.createObjectURL(f);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = url;
      });
      let side = 1600;
      for (let attempt = 0; attempt < 4; attempt++) {
        const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const g = canvas.getContext('2d');
        g.drawImage(img, 0, 0, w, h);
        let clear = false;
        if (!/jpe?g/i.test(f.type)) {
          const px = g.getImageData(0, 0, w, h).data;
          for (let i = 3; i < px.length; i += 4) if (px[i] < 250) { clear = true; break; }
        }
        const data = clear ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
        if (data.length <= 5800000) return data;
        side = Math.round(side * 0.75);
      }
      return '';
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  async function saveMoodPicture(key, f, done) {
    toast(t('bg_saving'));
    let image = '';
    if (f) {
      try { image = await shrinkMoodPicture(f); } catch { image = ''; }
      if (!image) { toast(t('img_not_image')); return; }
    }
    try {
      const res = await api('/api/mobile/mood_image', {
        method: 'POST', body: f ? { mood: key, image } : { mood: key, remove: true }, timeout: 90000,
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) { toast(errorText(d.error)); return; }
      const r = await waitCommand(d.id);
      if (!r.ok) { toast(errorText(r.error)); return; }
      toast(t('saved'));
      done();
    } catch { toast(t('failed')); }
  }

  function openYou(back) {
    withOptions(t('you'), back, () => {
      const p = (options && options.profile) || {};
      openSheet(t('you'), (body) => {
        const a = textField(t('you_address'), p.address, { single: true, max: 200, hint: t('you_address_hint') });
        const b = textField(t('you_persona'), p.persona, { rows: 5, max: 500, hint: t('you_persona_hint') });
        body.append(a.field, b.field);
        body.appendChild(footButtons(t('save'), async (btn) => {
          const r = await command('persona', { persona: b.el.value, address: a.el.value });
          if (r.ok) { closeSheet(); toast(t('saved')); } else { toast(errorText(r.error)); restoreBtn(btn, t('save')); }
        }));
      }, { back });
    });
  }


  // ── The chat's look (the PC's Ajustes → Apariencia del chat) ─────────
  // A change shows at once (the chat behind the sheet is the preview) and
  // goes to the PC, which applies it with its own handlers, so both look
  // the same. The PC's words are used for every label.
  function lookChange(args) {
    lookPending += 1;
    command('appearance', args).then((r) => {
      lookPending -= 1;
      if (!r.ok) toast(errorText(r.error));
      if (!lookPending) { rev = ''; poll(); }
    });
  }

  function openLook(back) {
    withOptions(t('appearance'), back, () => {
      const ap = options && options.appearance;
      if (!ap) { closeSheet(); toast(t('failed')); return; }
      const L = ap.labels || {};
      const look = Object.assign({}, ap.look);
      let hasImage = !!ap.has_image;
      openSheet(L.heading || t('appearance'), (body) => {
        const inputs = {};
        const section = (text, box) => {
          const l = document.createElement('div');
          l.className = 'menu-label';
          l.textContent = text || '';
          (box || body).appendChild(l);
        };

        // How the bubbles look, right at the top.
        const preview = document.createElement('div');
        preview.className = 'look-preview';
        const sample = (role, text) => {
          const row = document.createElement('div');
          row.className = 'row last ' + role;
          if (role === 'assistant') row.appendChild(faceNode('default'));
          const col = document.createElement('div');
          col.className = 'col';
          const b = document.createElement('div');
          b.className = 'bubble';
          b.innerHTML = format(text || '…');
          col.appendChild(b);
          row.appendChild(col);
          return row;
        };
        preview.append(sample('assistant', L.preview_ai), sample('user', L.preview_user));
        const warn = document.createElement('div');
        warn.className = 'look-warn';
        warn.textContent = L.low_contrast || '';
        body.append(preview, warn);

        section(L.themes);
        const grid = document.createElement('div');
        grid.className = 'theme-grid';
        const customNote = document.createElement('div');
        customNote.className = 'look-note';
        customNote.textContent = L.theme_custom || '';

        const live = () => {
          paintTheme(look);
          warn.hidden = readability(look) >= 4.5;
          customNote.hidden = look.theme !== 'custom';
          grid.querySelectorAll('.theme-chip').forEach((c) => c.classList.toggle('on', c.dataset.id === look.theme));
        };
        const syncInputs = () => {
          Object.entries(inputs).forEach(([key, el]) => {
            if (look[key] === undefined) return;
            el.value = look[key];
            if (el.fill) el.fill();
          });
        };

        (ap.themes || []).forEach((th, i) => {
          const c = document.createElement('button');
          c.type = 'button';
          c.className = 'theme-chip';
          c.dataset.id = th.id;
          c.style.animationDelay = (i * 25) + 'ms';
          c.innerHTML = '<span class="sw"><i></i><i></i></span><span class="tl"></span>';
          const dots = c.querySelectorAll('.sw i');
          dots[0].style.background = th.a;
          dots[1].style.background = th.b;
          c.querySelector('.tl').textContent = th.label;
          c.addEventListener('click', () => {
            buzz();
            Object.assign(look, th.look || {}, { theme: th.id });
            live();
            syncInputs();
            lookChange({ op: 'theme', theme: th.id });
          });
          grid.appendChild(c);
        });
        body.append(grid, customNote);

        const colorRow = (box, key, lab, custom) => {
          const row = document.createElement('label');
          row.className = 'color-row';
          const sw = document.createElement('input');
          sw.type = 'color';
          sw.value = look[key];
          const span = document.createElement('span');
          span.textContent = lab || '';
          row.append(sw, span);
          sw.addEventListener('input', () => {
            look[key] = sw.value;
            if (custom) look.theme = 'custom';
            live();
          });
          sw.addEventListener('change', () => lookChange({ op: 'value', key, value: sw.value }));
          inputs[key] = sw;
          box.appendChild(row);
        };
        const slider = (box, lab, key, lo, hi, stepv, fmt, custom) => {
          const row = document.createElement('div');
          row.className = 'slider-row';
          row.innerHTML = '<div class="slider-head"><span class="lab"></span><span class="val"></span></div>';
          row.querySelector('.lab').textContent = lab || '';
          const val = row.querySelector('.val');
          const r = document.createElement('input');
          r.type = 'range';
          r.min = lo;
          r.max = hi;
          r.step = stepv;
          r.value = look[key];
          r.fill = () => {
            r.style.setProperty('--p', ((Number(r.value) - lo) / (hi - lo) * 100) + '%');
            val.textContent = fmt(Number(r.value));
          };
          r.fill();
          r.addEventListener('input', () => {
            look[key] = Number(r.value);
            if (custom) look.theme = 'custom';
            r.fill();
            live();
          });
          r.addEventListener('change', () => lookChange({ op: 'value', key, value: Number(r.value) }));
          inputs[key] = r;
          row.appendChild(r);
          box.appendChild(row);
        };

        section(L.colors);
        const colors = document.createElement('div');
        colors.className = 'color-grid';
        [['ai_bubble', L.ai_bubble], ['user_bubble', L.user_bubble], ['text', L.text_color],
          ['accent', L.accent], ['surface', L.surface]].forEach(([key, lab]) => colorRow(colors, key, lab, true));
        body.appendChild(colors);
        slider(body, L.opacity, 'opacity', 0.35, 1, 0.01, (v) => Math.round(v * 100) + '%', true);
        slider(body, L.radius, 'radius', 0, 32, 1, (v) => v + ' px', true);
        slider(body, L.width, 'width', 55, 95, 1, (v) => v + '%', true);

        section(L.font);
        const fonts = document.createElement('div');
        fonts.className = 'font-grid';
        const markFont = () => fonts.querySelectorAll('.font-chip').forEach((c) => c.classList.toggle('on', c.dataset.id === look.font));
        (ap.fonts || []).forEach((f) => {
          loadFont(f.id);
          const c = document.createElement('button');
          c.type = 'button';
          c.className = 'font-chip';
          c.dataset.id = f.id;
          c.textContent = f.label;
          c.style.fontFamily = FONT_STACKS[f.id] || '';
          c.addEventListener('click', () => {
            buzz();
            look.font = f.id;
            markFont();
            live();
            lookChange({ op: 'value', key: 'font', value: f.id });
          });
          fonts.appendChild(c);
        });
        markFont();
        body.appendChild(fonts);
        slider(body, L.font_size, 'font_size', 13, 26, 1, (v) => v + ' px', false);
        slider(body, L.line_height, 'line_height', 1.2, 2, 0.05, (v) => v.toFixed(2), false);

        // The chat's background: the same choices as on the PC.
        section(L.background);
        const seg = document.createElement('div');
        seg.className = 'seg';
        const bgBox = document.createElement('div');
        bgBox.className = 'bg-box';
        const file = document.createElement('input');
        file.type = 'file';
        file.accept = 'image/*';
        file.hidden = true;
        const markMode = () => seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.mode === look.bg_mode));
        const fillBg = () => {
          bgBox.replaceChildren();
          const m = look.bg_mode;
          if (m === 'color' || m === 'gradient') {
            const box = document.createElement('div');
            box.className = 'color-grid';
            colorRow(box, 'bg_color', L.bg_color, false);
            if (m === 'gradient') colorRow(box, 'bg_color2', L.bg_gradient, false);
            bgBox.appendChild(box);
          }
          if (m === 'image') {
            const row = document.createElement('div');
            row.className = 'row-btns';
            const pick = document.createElement('button');
            pick.type = 'button';
            pick.className = 'ghost';
            pick.textContent = L.bg_upload || '…';
            pick.addEventListener('click', () => file.click());
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'ghost danger';
            del.textContent = L.bg_remove || '✕';
            del.addEventListener('click', () => {
              buzz();
              hasImage = false;
              look.bg_mode = 'none';
              markMode();
              fillBg();
              lookChange({ op: 'remove_bg' });
            });
            row.append(pick, del);
            bgBox.appendChild(row);
          }
          if (m !== 'none') slider(bgBox, L.bg_dim, 'bg_dim', 0, 0.85, 0.05, (v) => Math.round(v * 100) + '%', false);
          if (m === 'image' || m === 'scene') slider(bgBox, L.bg_blur, 'bg_blur', 0, 20, 1, (v) => v + ' px', false);
        };
        [['none', L.bg_none], ['color', L.bg_color], ['gradient', L.bg_gradient],
          ['image', L.bg_image], ['scene', L.bg_scene]].forEach(([mode, lab]) => {
          const bt = document.createElement('button');
          bt.type = 'button';
          bt.dataset.mode = mode;
          bt.textContent = lab || mode;
          bt.addEventListener('click', () => {
            buzz();
            if (mode === 'image' && !hasImage) { file.click(); return; }
            if (look.bg_mode === mode) return;
            look.bg_mode = mode;
            markMode();
            fillBg();
            lookChange({ op: 'bg_mode', mode });
          });
          seg.appendChild(bt);
        });
        file.addEventListener('change', async () => {
          const f = file.files && file.files[0];
          file.value = '';
          if (!f) return;
          toast(t('bg_saving'));
          let data = '';
          try { data = await shrink(f, 1600); } catch { data = ''; }
          if (!data) { toast(L.bg_not_image || t('pic_failed')); return; }
          try {
            const res = await api('/api/mobile/background', { method: 'POST', body: { image: data }, timeout: 60000 });
            const d = await res.json().catch(() => ({}));
            if (!res.ok || !d.ok) { toast(L[d.error] || t('failed')); return; }
            hasImage = true;
            look.bg_mode = 'image';
            markMode();
            fillBg();
            toast(t('saved'));
            rev = '';
            poll();
          } catch { toast(t('failed')); }
        });
        markMode();
        fillBg();
        body.append(seg, bgBox, file);

        const reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'ghost wide';
        reset.textContent = L.reset || '↺';
        reset.addEventListener('click', async () => {
          buzz();
          busyOn(reset);
          lookPending += 1;
          const r = await command('appearance', { op: 'reset' });
          lookPending -= 1;
          rev = '';
          await poll();
          if (r.ok) openLook(back);
          else { toast(errorText(r.error)); restoreBtn(reset, L.reset || '↺'); }
        });
        body.appendChild(reset);
        live();
      }, { back });
    });
  }

  function openSettings(back) {
    withOptions(t('settings'), back, () => {
      const s = (options && options.settings) || {};
      openSheet(t('settings'), (body) => {
        const row = (key, lab, sub, value, i) => {
          const el = document.createElement('div');
          el.className = 'switch-row';
          el.style.animationDelay = (i * 30) + 'ms';
          el.innerHTML = '<span class="grow"><span class="lab"></span><span class="sub"></span></span>';
          el.querySelector('.lab').textContent = lab;
          el.querySelector('.sub').textContent = sub;
          const sw = document.createElement('button');
          sw.type = 'button';
          sw.className = 'switch' + (value ? ' on' : '');
          sw.setAttribute('role', 'switch');
          sw.setAttribute('aria-checked', value ? 'true' : 'false');
          sw.setAttribute('aria-label', lab);
          sw.addEventListener('click', async () => {
            if (sw.classList.contains('busy')) return;
            const next = !sw.classList.contains('on');
            buzz();
            sw.classList.toggle('on', next);
            sw.setAttribute('aria-checked', next ? 'true' : 'false');
            sw.classList.add('busy');
            const r = await command('setting', { key, value: next });
            sw.classList.remove('busy');
            if (!r.ok) {
              sw.classList.toggle('on', !next);
              sw.setAttribute('aria-checked', !next ? 'true' : 'false');
              toast(errorText(r.error));
            }
          });
          el.appendChild(sw);
          body.appendChild(el);
        };
        row('memory', t('set_memory'), t('set_memory_sub'), s.memory, 0);
        row('scene_everyday', t('set_scene_chat'), t('set_scene_chat_sub'), s.scene_everyday, 1);
        row('scene_stories', t('set_scene_stories'), t('set_scene_stories_sub'), s.scene_stories, 2);
        // The PC's actions from here: switched on at the PC (📱 window) only.
        const remote = document.createElement('div');
        remote.className = 'switch-row info';
        remote.style.animationDelay = '90ms';
        remote.innerHTML = '<span class="grow"><span class="lab"></span><span class="sub"></span></span><span class="state"></span>';
        remote.querySelector('.lab').textContent = '⚡ ' + t('remote_title');
        remote.querySelector('.sub').textContent = !s.remote_actions ? t('remote_off')
          : (s.pc_actions ? t('remote_on') : t('remote_need_actions'));
        remote.classList.toggle('is-on', !!(s.remote_actions && s.pc_actions));
        body.appendChild(remote);
        // Sounds live on this phone only (nothing to ask the PC).
        body.appendChild(menuLabel(t('sounds')));
        const sndHint = document.createElement('div');
        sndHint.className = 'pics-hint';
        sndHint.textContent = t('sounds_sub');
        body.appendChild(sndHint);
        const localSwitch = (lab, sub, storeKey, i) => {
          const el = document.createElement('div');
          el.className = 'switch-row';
          el.style.animationDelay = (i * 30) + 'ms';
          el.innerHTML = '<span class="grow"><span class="lab"></span><span class="sub"></span></span>';
          el.querySelector('.lab').textContent = lab;
          el.querySelector('.sub').textContent = sub;
          const sw = document.createElement('button');
          const on = store.get(storeKey) !== 'off';
          sw.type = 'button';
          sw.className = 'switch' + (on ? ' on' : '');
          sw.setAttribute('role', 'switch');
          sw.setAttribute('aria-checked', on ? 'true' : 'false');
          sw.setAttribute('aria-label', lab);
          sw.addEventListener('click', () => {
            const next = !sw.classList.contains('on');
            buzz();
            if (next) store.del(storeKey); else store.set(storeKey, 'off');
            sw.classList.toggle('on', next);
            sw.setAttribute('aria-checked', next ? 'true' : 'false');
          });
          el.appendChild(sw);
          body.appendChild(el);
        };
        localSwitch(t('snd_msg'), t('snd_msg_sub'), K.sndMsg, 3);
        localSwitch(t('snd_ui'), t('snd_ui_sub'), K.sndUi, 4);
      }, { back });
    });
  }

  function openMemories(back) {
    openSheet(t('memories'), (body) => {
      const box = document.createElement('div');
      box.innerHTML = '<div class="muted"><span class="dots"><i></i><i></i><i></i></span></div>';
      body.appendChild(box);
      const label = (text, extra) => {
        const l = document.createElement('div');
        l.className = 'menu-label';
        l.textContent = text;
        if (extra) {
          const c = document.createElement('span');
          c.className = 'count';
          c.textContent = extra;
          l.appendChild(c);
        }
        return l;
      };
      // quiet: after adding a pin only the new one animates in.
      const load = async (quiet) => {
        let data;
        try {
          const res = await api('/api/mobile/facts');
          data = res.ok ? await res.json() : null;
        } catch { data = null; }
        box.replaceChildren();
        if (!data) {
          const e = document.createElement('div');
          e.className = 'muted';
          e.textContent = t('failed');
          box.appendChild(e);
          return;
        }
        const pins = data.pins || [];
        const tastes = data.tastes || [];
        const facts = (data.facts || []).slice().sort((a, b) =>
          (parseInt(b.importancia || b.importance, 10) || 0) - (parseInt(a.importancia || a.importance, 10) || 0));
        let n = 0;
        const delay = (el) => {
          if (quiet) el.style.animation = 'none';
          else el.style.animationDelay = Math.min(n++, 14) * 22 + 'ms';
          return el;
        };

        // Pinned: always in the prompt. Write one by hand, or unpin.
        const pinsLabel = label(t('mem_pins'), pins.length + '/20');
        box.appendChild(pinsLabel);
        const add = document.createElement('div');
        add.className = 'pin-add';
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 300;
        input.enterKeyHint = 'done';
        input.placeholder = t('mem_pin_ph');
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'pin-add-btn';
        addBtn.innerHTML = svg('pin', 18);
        addBtn.setAttribute('aria-label', t('mem_pin_add'));
        addBtn.disabled = true;
        input.addEventListener('input', () => { addBtn.disabled = !input.value.trim(); });
        const submit = async () => {
          const text = input.value.trim();
          if (!text || addBtn.disabled) return;
          addBtn.disabled = true;
          addBtn.innerHTML = '<span class="spin"></span>';
          const r = await messageOp('add_pin', '', { text });
          if (r.ok) {
            buzz();
            toast(t('pinned'));
            await load(true);
            const all = box.querySelectorAll('.pin-item');
            if (all.length) all[all.length - 1].classList.add('fresh');
            const again = box.querySelector('.pin-add input');
            if (again) again.focus();
            return;
          }
          addBtn.innerHTML = svg('pin', 18);
          addBtn.disabled = false;
          toast(errorText(r.error));
        };
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); submit(); }
        });
        addBtn.addEventListener('click', submit);
        add.append(input, addBtn);
        box.appendChild(delay(add));
        pins.forEach((pin) => {
          const item = delay(document.createElement('div'));
          item.className = 'fact pin-item';
          const txt = document.createElement('div');
          txt.className = 'grow';
          const who = document.createElement('div');
          who.className = 'cat';
          who.textContent = pin.by === 'companion' ? companion.name : t('you');
          const line = document.createElement('div');
          line.className = 'pin-text';
          line.textContent = pin.text;
          txt.append(who, line);
          const x = document.createElement('button');
          x.type = 'button';
          x.className = 'pin-x';
          x.setAttribute('aria-label', t('unpin'));
          x.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
          x.addEventListener('click', async () => {
            x.disabled = true;
            item.classList.add('leaving');
            const r = await messageOp('unpin', pin.id);
            if (r.ok) {
              toast(t('unpinned'));
              // Fold it away instead of redrawing the list.
              item.style.height = item.offsetHeight + 'px';
              void item.offsetHeight;
              item.classList.add('gone');
              setTimeout(() => item.remove(), 280);
              pinsLabel.querySelector('.count').textContent = box.querySelectorAll('.pin-item:not(.gone)').length + '/20';
              return;
            }
            item.classList.remove('leaving');
            x.disabled = false;
            toast(errorText(r.error));
          });
          item.append(txt, x);
          box.appendChild(item);
        });

        if (tastes.length) {
          box.appendChild(label(t('mem_tastes')));
          // Short likes as chips; long ones (answers from the "how well do I
          // know you" game) as lines, like the facts.
          const short = tastes.filter((tt) => tt.value.length <= 40);
          const long = tastes.filter((tt) => tt.value.length > 40);
          const chips = document.createElement('div');
          chips.className = 'chips';
          short.slice().reverse().forEach((tt) => {
            const c = delay(document.createElement('span'));
            c.className = 'chip';
            if (tt.category) {
              const k = document.createElement('b');
              k.textContent = tt.category;
              c.append(k, document.createTextNode(' ' + tt.value));
            } else {
              c.textContent = tt.value;
            }
            chips.appendChild(c);
          });
          if (short.length) box.appendChild(chips);
          long.slice().reverse().forEach((tt) => {
            const item = delay(document.createElement('div'));
            item.className = 'fact';
            if (tt.category) {
              const c = document.createElement('div');
              c.className = 'cat';
              c.textContent = tt.category;
              item.appendChild(c);
            }
            const txt = document.createElement('div');
            txt.textContent = tt.value;
            item.appendChild(txt);
            box.appendChild(item);
          });
        }

        if (facts.length) {
          box.appendChild(label(t('mem_facts')));
          facts.forEach((f) => {
            const item = delay(document.createElement('div'));
            item.className = 'fact';
            const cat = f.categoria || f.category || '';
            if (cat) {
              const c = document.createElement('div');
              c.className = 'cat';
              c.textContent = cat;
              item.appendChild(c);
            }
            const txt = document.createElement('div');
            txt.textContent = f.hecho || f.fact || f.text || '';
            item.appendChild(txt);
            box.appendChild(item);
          });
        }
        if (!pins.length && !tastes.length && !facts.length) {
          const e = document.createElement('div');
          e.className = 'muted';
          e.textContent = t('memories_empty', { name: companion.name });
          box.appendChild(e);
        }
      };
      load();
    }, { back });
  }

  // ── Start ───────────────────────────────────────────────────────────
  function readLink() {
    // <page>#r=<relay>&k=<token>&s=<tunnel>. The fragment is removed from
    // the address bar and history right away.
    const hash = location.hash.replace(/^#/, '');
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const k = params.get('k');
    const s = params.get('s');
    const r = params.get('r');
    if (k && /^[A-Za-z0-9_-]{16,128}$/.test(k)) {
      if (k !== store.get(K.token)) { store.del(K.chat); imgStore.clear(); }
      store.set(K.token, k);
    }
    if (r && /^[A-Za-z0-9_-]{22,64}$/.test(r)) store.set(K.relay, r);
    if (s && TUNNEL_RE.test(s)) store.set(K.server, s);
    else if (onTunnel) store.set(K.server, location.origin);
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignore */ }
  }

  async function start() {
    token = store.get(K.token);
    relay = store.get(K.relay);
    server = (store.get(K.server) || (onTunnel ? location.origin : '')).replace(/\/+$/, '');
    if (!token) {
      showPair();
      return;
    }
    const status = async () => {
      if (!server) return null;
      try { return await api('/api/mobile/status', { timeout: 12000 }); } catch { return null; }
    };
    let res = await status();
    if ((!res || (!res.ok && res.status !== 404)) && relay) {
      relayAskedAt = 0;
      if (await askRelay()) res = await status();
    }
    if (!res || (!res.ok && res.status !== 404)) {
      // The PC is off or Ashley is closed. Keep the chat from last time on
      // screen if there is one.
      if (messages.length) {
        connected = true;
        showChat();
        failures = 4;
        banner(t('down_banner'));
        render({ forceBottom: true });
        refreshStatus();
        schedule();
      } else {
        showScreen('📡', t('down_title'), t('down_body'), t('retry'), start);
      }
      return;
    }
    if (res.status === 404) return accessOff();
    const data = await res.json();
    if (!data.paired) return badToken();
    applyLang(data.lang);
    applyTheme(data.theme);
    connected = true;
    applyCompanion(data.companion);
    failures = 0;
    banner('');
    showChat();
    render({ forceBottom: true });
    refreshStatus();
    poll();
    loadOptions();
  }

  readLink();
  function connectFromLink() {
    readLink();
    clearTimeout(pollTimer);
    connected = false;
    rev = '';
    messages = [];
    seen = new Set();
    loadCache();
    start();
  }
  // A new QR opened in the tab that already shows this page only changes the
  // part after '#': no reload, so read it here and connect again.
  window.addEventListener('hashchange', () => {
    if (!/[#&]k=/.test(location.hash)) return;
    connectFromLink();
  });
  // The installed app: the link copied in the browser, pasted here.
  async function pasteLink() {
    const field = $('paste-input');
    let text = field.value.trim();
    if (!text && navigator.clipboard && navigator.clipboard.readText) {
      try { text = (await navigator.clipboard.readText()).trim(); } catch { /* not allowed */ }
    }
    if (!text) { field.focus(); toast(t('paste_ph')); return; }
    const at = text.indexOf('#');
    const frag = at >= 0 ? text.slice(at + 1) : '';
    if (!/(^|&)k=[A-Za-z0-9_-]{16,128}(&|$)/.test(frag)) { toast(t('paste_bad')); return; }
    field.value = '';
    try { history.replaceState(null, '', location.pathname + location.search + '#' + frag); } catch { /* ignore */ }
    connectFromLink();
  }
  $('paste-btn').addEventListener('click', pasteLink);
  document.documentElement.lang = lang;
  labelChrome();
  const draft = store.get(K.draft);
  if (draft) input.value = draft;
  autosize();
  fitViewport();
  if (loadCache() && store.get(K.token)) {
    showChat();
    render({ forceBottom: true });
    paintFromStore();
  }
  start();
})();
