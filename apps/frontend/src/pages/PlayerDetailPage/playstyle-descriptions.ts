import { extendedCopy } from '../../locales/extended-copy';
import type { Language } from '../../common/language';

const descriptions: Record<string, Partial<Record<Language, string>>> = {
  Technical: {
    fr:
      'Atteint une vitesse supérieure en sprint contrôlé et négocie les virages larges avec plus de précision en dribblant.',
    de:
      'Höheres Tempo beim kontrollierten Sprint und präzisere weite Kurven beim Dribbling.',
    ja: 'コントロールスプリントの速度が上がり、ドリブル中の大きな方向転換が正確になる。',
    zh: '控球冲刺速度更快，盘带时的大幅转向更精准。',
    es:
      'Mayor velocidad de esprint controlado y giros más precisos al regatear.',
    'pt-BR':
      'Maior velocidade na corrida controlada e curvas mais precisas ao driblar.',
    it:
      'Velocità più alta nello scatto controllato e svolte più precise in dribbling.',
    'zh-TW': '控球衝刺速度更快，盤帶轉向更精準。',
    ko: '컨트롤 스프린트가 더 빠르고 드리블 중 방향 전환이 더 정확합니다.',
  },
  Rapid: {
    fr:
      'Sprinte plus vite balle au pied et commet moins d’erreurs en poussant le ballon devant soi.',
    de:
      'Sprintet mit Ball schneller und macht beim Vorlegen seltener Fehler.',
    ja: 'ドリブル中のスプリントが速くなり、ボールを前に出すときのミスが減る。',
    zh: '带球冲刺更快，大步趟球时更不容易失误。',
    es: 'Esprint más rápido con el balón y menos errores al adelantárselo.',
    'pt-BR': 'Corrida mais rápida com a bola e menos erros ao adiantá-la.',
    it: 'Scatti più veloci con la palla e meno errori quando la si allunga.',
    'zh-TW': '帶球衝刺速度更快，大步趟球時較不容易出錯。',
    ko: '드리블 중 스프린트가 더 빠르고 공을 앞으로 밀어 놓을 때 실수가 줄어듭니다.',
  },
  Flair: {
    fr:
      'Améliore la précision des passes et tirs spectaculaires, avec des gestes techniques lorsque la situation le permet.',
    de:
      'Präzisere Trickpässe und Trickschüsse. Führt in passenden Situationen besondere Bewegungen aus.',
    ja: '華麗なパスとシュートの精度が上がり、適切な場面で華麗な動きを繰り出す。',
    zh: '花式传球和射门更精准，并在适合时做出花式动作。',
    es:
      'Más precisión en pases y tiros de fantasía, con gestos vistosos cuando la jugada lo permite.',
    'pt-BR':
      'Mais precisão em passes e chutes de efeito, com movimentos de estilo quando a jogada permite.',
    it:
      'Passaggi e tiri di fantasia più precisi, con giocate spettacolari quando la situazione lo consente.',
    'zh-TW': '花式傳球與射門更精準，並在適合時做出花式動作。',
    ko: '상황이 맞으면 화려한 동작을 사용하며, 묘기 패스와 슛이 더 정확합니다.',
  },
  First_Touch: {
    fr:
      'Contrôle le ballon avec moins d’erreurs et enchaîne plus vite avec un dribble maîtrisé.',
    de:
      'Weniger Fehler bei der Ballannahme und schnellerer Übergang ins Dribbling mit besserer Kontrolle.',
    ja: 'トラップのミスが減り、安定したコントロールで素早くドリブルに移れる。',
    zh: '停球失误更少，能更快、更稳地衔接盘带。',
    es: 'Más control en la recepción y una transición más rápida al regate.',
    'pt-BR':
      'Mais controle ao dominar a bola e transição mais rápida para o drible.',
    it: 'Controllo migliore allo stop e passaggio più rapido al dribbling.',
    'zh-TW': '停球更穩，能更快銜接盤帶。',
    ko: '볼을 받을 때 더 안정적으로 제어하고 빠르게 드리블로 전환합니다.',
  },
  Trickster: {
    fr:
      'Permet d’exécuter des gestes techniques exclusifs en soulevant le ballon.',
    de:
      'Ermöglicht exklusive Spezialbewegungen, bei denen der Ball hochgespielt wird.',
    ja: 'ボールを浮かせる独自のスキルムーブを使える。',
    zh: '可以使用独特的挑球花式动作。',
    es:
      'Permite realizar movimientos de habilidad con toques elevados exclusivos.',
    'pt-BR': 'Permite executar dribles exclusivos levantando a bola.',
    it: 'Consente di eseguire mosse abilità esclusive alzando la palla.',
    'zh-TW': '能做出獨特的挑球花式動作。',
    ko: '공을 띄우는 고유 개인기를 사용할 수 있습니다.',
  },
  Press_Proven: {
    fr:
      'Garde le ballon près du pied en trottinant et le protège mieux contre les adversaires plus puissants.',
    de:
      'Führt den Ball beim lockeren Laufen eng am Fuß und schirmt ihn besser gegen kräftigere Gegner ab.',
    ja: 'ジョギング中のドリブルでボールが足元から離れにくく、力の強い相手からボールを守りやすい。',
    zh: '慢跑盘带时能把球控制在脚边，更有效地抵挡强壮对手的逼抢。',
    es:
      'Facilita mantener el balón cerca al trotar y protegerlo de rivales más fuertes.',
    'pt-BR':
      'Ajuda a manter a bola perto ao trotar e protegê-la de adversários mais fortes.',
    it:
      'Aiuta a tenere la palla vicina durante la corsa leggera e a proteggerla da avversari più forti.',
    'zh-TW': '慢跑盤帶時能把球控制在腳邊，更容易抵擋強壯對手的逼搶。',
    ko: '가볍게 달리며 드리블할 때 공을 가까이 두고 힘이 센 상대에게서 더 잘 지킵니다.',
  },
  Jockey: {
    fr:
      'Améliore la vitesse de déplacement défensif rapide et la transition vers le sprint.',
    de:
      'Erhöht das Tempo bei schnellen Abwehrbewegungen und verbessert den Übergang zum Sprint.',
    ja: '高速のジョッキー移動が速くなり、スプリントへの切り替えも早くなる。',
    zh: '提高快速跟防的移动速度，能更快转为冲刺。',
    es:
      'Desplazamiento defensivo más rápido y transición más ágil al esprint.',
    'pt-BR':
      'Contenção defensiva mais veloz e transição mais rápida para a corrida.',
    it: 'Movimenti difensivi più rapidi e transizione allo scatto più veloce.',
    'zh-TW': '防守跟防速度更快，能更快轉為衝刺。',
    ko: '수비 견제 이동이 더 빠르고 스프린트로 빠르게 전환합니다.',
  },
  Block: {
    fr: 'Augmente la portée et l’efficacité des contres.',
    de: 'Erhöht die Reichweite und die Erfolgschancen bei Blocks.',
    ja: 'ブロックの範囲が広がり、成功しやすくなる。',
    zh: '扩大封堵范围，提高封堵成功率。',
    es: 'Aumenta el alcance y la eficacia al bloquear.',
    'pt-BR': 'Aumenta o alcance e a eficácia dos bloqueios.',
    it: 'Aumenta la portata e l’efficacia delle respinte.',
    'zh-TW': '擴大封堵範圍，提高封堵成功率。',
    ko: '블록 범위가 넓어지고 성공 확률이 높아집니다.',
  },
  Intercept: {
    fr:
      'Augmente la portée des interceptions et facilite la conservation du ballon.',
    de:
      'Erhöht die Reichweite beim Abfangen von Pässen und erleichtert die anschließende Ballkontrolle.',
    ja: 'インターセプトの範囲が広がり、奪ったボールを保持しやすくなる。',
    zh: '扩大拦截范围，拦截后更容易保住球权。',
    es:
      'Aumenta el alcance y ayuda a mantener la posesión tras una intercepción.',
    'pt-BR':
      'Aumenta o alcance e ajuda a manter a posse após uma interceptação.',
    it:
      'Aumenta la portata e facilita il mantenimento del possesso dopo un intercetto.',
    'zh-TW': '攔截範圍更廣，攔截後更容易保有球權。',
    ko: '가로채기 범위가 넓어지고 성공 후 공을 소유하기 쉬워집니다.',
  },
  Anticipate: {
    fr:
      'Améliore les tacles debout et permet de stopper le ballon directement dans ses pieds.',
    de:
      'Verbessert Tacklings im Stehen und ermöglicht es, den Ball dabei direkt am Fuß zu stoppen.',
    ja: '立ったままのタックルが成功しやすくなり、ボールを足元に止められる。',
    zh: '提高站立抢断的成功率，抢断时能把球直接停在脚边。',
    es:
      'Mejora las entradas de pie y permite dejar el balón controlado al ejecutarlas.',
    'pt-BR':
      'Melhora os desarmes em pé e permite manter a bola sob controle ao executá-los.',
    it:
      'Migliora i contrasti in piedi e permette di trattenere la palla ai propri piedi.',
    'zh-TW': '提升站立搶斷效果，搶斷後可以直接把球停在腳邊。',
    ko: '스탠딩 태클 성공률이 높아지며 성공 시 공을 발밑에 멈출 수 있습니다.',
  },
  Slide_Tackle: {
    fr: 'Permet de stopper le ballon dans ses pieds lors d’un tacle glissé.',
    de:
      'Ermöglicht es, den Ball bei einer Grätsche direkt am Fuß zu stoppen.',
    ja: 'スライディングタックルでボールを足元に止められる。',
    zh: '滑铲时能把球直接停在脚边。',
    es:
      'Permite detener el balón a los pies al realizar una entrada deslizante.',
    'pt-BR': 'Permite parar a bola junto aos pés ao executar um carrinho.',
    it:
      'Permette di fermare la palla ai propri piedi con un contrasto in scivolata.',
    'zh-TW': '滑鏟時能直接把球停在腳邊。',
    ko: '슬라이딩 태클 시 공을 발밑에 멈출 수 있습니다.',
  },
  Bruiser: {
    fr: 'Augmente la puissance des tacles avec contact physique.',
    de: 'Mehr Kraft bei Tacklings mit Körpereinsatz.',
    ja: '体を使ったタックルの強さが増す。',
    zh: '提高身体对抗式抢断的力量。',
    es: 'Aumenta la fuerza en las entradas con contacto físico.',
    'pt-BR': 'Aumenta a força nos desarmes com contato físico.',
    it: 'Aumenta la forza nei contrasti fisici.',
    'zh-TW': '提升以身體接觸搶斷時的力量。',
    ko: '몸싸움이 수반되는 태클이 더 강해집니다.',
  },
  Finesse_Shot: {
    fr: 'Tirs en finesse plus rapides, précis et enroulés.',
    de:
      'Angeschnittene Schüsse werden schneller, präziser und mit mehr Effet ausgeführt.',
    ja: 'コントロールシュートが速くなり、カーブと精度が向上する。',
    zh: '搓射出脚更快，弧度更大，也更精准。',
    es: 'Tiros colocados más rápidos, precisos y con más efecto.',
    'pt-BR': 'Chutes colocados mais rápidos, precisos e com mais curva.',
    it: 'Tiri a giro più rapidi e precisi, con maggiore effetto.',
    'zh-TW': '搓射出腳更快、弧度更大，也更精準。',
    ko: '감아차기가 더 빠르고 정확하며 크게 휘어집니다.',
  },
  Chip_Shot: {
    fr: 'Lobs plus rapides et plus précis.',
    de: 'Lupfer werden schneller und präziser ausgeführt.',
    ja: 'ループシュートが速く、正確になる。',
    zh: '挑射出脚更快，也更精准。',
    es: 'Vaselinas más rápidas y precisas.',
    'pt-BR': 'Cavadinhas mais rápidas e precisas.',
    it: 'Pallonetti più rapidi e precisi.',
    'zh-TW': '挑射出腳更快，也更精準。',
    ko: '칩슛이 더 빠르고 정확합니다.',
  },
  Power_Shot: {
    fr:
      'Exécute les frappes puissantes plus vite et augmente la vitesse du ballon.',
    de:
      'Führt Powerschüsse schneller aus und erhöht die Ballgeschwindigkeit.',
    ja: 'パワーシュートの動作が速くなり、ボールの速度も上がる。',
    zh: '大力射门出脚更快，球速更高。',
    es:
      'Tiros potentes con una ejecución más rápida y mayor velocidad de balón.',
    'pt-BR':
      'Chutes potentes com execução mais rápida e maior velocidade da bola.',
    it:
      'Tiri potenti eseguiti più rapidamente e con maggiore velocità della palla.',
    'zh-TW': '大力射門出腳更快，球速更高。',
    ko: '파워 슛을 더 빠르게 차며 공의 속도가 높아집니다.',
  },
  Dead_Ball: {
    fr:
      'Coups de pied arrêtés plus rapides, précis et enroulés. La trajectoire prévisualisée est plus longue.',
    de:
      'Standards mit höherem Tempo, mehr Effet und größerer Präzision. Die Flugbahnvorschau reicht weiter.',
    ja: 'セットプレーで球速、カーブ、精度が向上し、弾道の予測線が長くなる。',
    zh: '定位球球速更快、弧度更大、精度更高，球路预览线更长。',
    es:
      'Más velocidad, efecto y precisión a balón parado. La trayectoria prevista se muestra durante más distancia.',
    'pt-BR':
      'Mais velocidade, curva e precisão em bolas paradas. A prévia da trajetória fica mais longa.',
    it:
      'Calci piazzati più rapidi, precisi e a effetto. L’anteprima della traiettoria è più lunga.',
    'zh-TW': '定位球球速更快、弧度更大，也更精準，球路預覽線也更長。',
    ko: '세트피스의 속도와 회전, 정확도가 높아지고 궤적 안내선이 길어집니다.',
  },
  Power_Header: {
    fr: 'Têtes plus puissantes et précises.',
    de: 'Kopfbälle mit mehr Kraft und Präzision.',
    ja: 'ヘディングの強さと精度が向上する。',
    zh: '头球力量和准确度更高。',
    es: 'Remates de cabeza más potentes y precisos.',
    'pt-BR': 'Cabeceios mais fortes e precisos.',
    it: 'Colpi di testa più potenti e precisi.',
    'zh-TW': '頭球力量與準確度更高。',
    ko: '헤더가 더 강하고 정확합니다.',
  },
  Far_Throw: {
    fr:
      'En mode gardien, la portée et la prise de balle s’améliorent en fin de match.',
    de:
      'Im Torwartmodus verbessern sich Reichweite und Ballsicherheit gegen Spielende.',
    ja: 'GKモードで試合終盤の守備範囲とキャッチ能力が向上する。',
    zh: '在守门员模式中，临近比赛结束时提高扑救范围和接球能力。',
    es:
      'En el modo de portero, mejora el alcance y el manejo del balón hacia el final del partido.',
    'pt-BR':
      'No modo de goleiro, melhora o alcance e o controle da bola perto do fim da partida.',
    it:
      'In modalità portiere, migliora portata e presa verso la fine della partita.',
    'zh-TW': '在守門員模式中，接近比賽結束時提升撲救範圍與接球能力。',
    ko: '골키퍼 모드에서 경기 막바지에 도달 범위와 볼 처리 능력이 향상됩니다.',
  },
  Footwork: {
    fr:
      'En mode gardien, améliore la vitesse et les réactions dans les duels en un contre un.',
    de:
      'Im Torwartmodus verbessern sich Tempo und Reaktion in Eins-gegen-eins-Situationen.',
    ja: 'GKモードで1対1のスピードと反応が向上する。',
    zh: '在守门员模式中，提高一对一时的移动速度和反应。',
    es:
      'En el modo de portero, mejora la velocidad y la reacción en el uno contra uno.',
    'pt-BR':
      'No modo de goleiro, melhora a velocidade e a reação no um contra um.',
    it:
      'In modalità portiere, migliora velocità e reattività nell’uno contro uno.',
    'zh-TW': '在守門員模式中，提升一對一時的移動速度與反應。',
    ko: '골키퍼 모드에서 일대일 상황의 속도와 반응이 향상됩니다.',
  },
  Cross_Claimer: {
    fr:
      'En mode gardien, améliore les réflexes et les réactions sur les coups de pied arrêtés adverses.',
    de:
      'Im Torwartmodus verbessern sich Reflexe und Reaktion bei gegnerischen Standards.',
    ja: 'GKモードで相手のセットプレーに対する反応と反射神経が向上する。',
    zh: '在守门员模式中，提高应对对方定位球时的反应能力。',
    es:
      'En el modo de portero, mejora los reflejos y la reacción ante el balón parado del rival.',
    'pt-BR':
      'No modo de goleiro, melhora os reflexos e reações nas bolas paradas do adversário.',
    it:
      'In modalità portiere, migliora riflessi e reazioni sui calci piazzati avversari.',
    'zh-TW': '在守門員模式中，提升面對對方定位球時的反應。',
    ko: '골키퍼 모드에서 상대 세트피스에 대한 반사 신경과 반응이 향상됩니다.',
  },
  Far_Reach: {
    fr:
      'En mode gardien, augmente la portée et la détente sur les tirs de l’extérieur de la surface.',
    de:
      'Im Torwartmodus verbessern sich Reichweite und Sprungkraft bei Schüssen von außerhalb des Strafraums.',
    ja: 'GKモードでペナルティーエリア外からのシュートを止める際、守備範囲とジャンプ力が向上する。',
    zh: '在守门员模式中，提高扑救禁区外射门时的范围与弹跳能力。',
    es:
      'En el modo de portero, mejora el alcance y el salto al parar tiros desde fuera del área.',
    'pt-BR':
      'No modo de goleiro, melhora o alcance e o salto ao defender chutes de fora da área.',
    it:
      'In modalità portiere, migliora estensione ed elevazione nelle parate sui tiri da fuori area.',
    'zh-TW': '在守門員模式中，提升撲救禁區外射門時的範圍與彈跳能力。',
    ko: '골키퍼 모드에서 페널티 지역 밖의 슛을 막을 때 도달 범위와 점프력이 향상됩니다.',
  },
  Deflector: {
    fr: 'Améliore le contrôle des ballons repoussés par le gardien.',
    de: 'Verbessert die Kontrolle, wenn der Torwart einen Ball abwehrt.',
    ja: 'GKがボールを弾くときのコントロールが向上する。',
    zh: '提升门将扑救时的挡球控制。',
    es:
      'Facilita desviar las paradas a zonas seguras y controlar la velocidad del rebote.',
    'pt-BR':
      'Ajuda a espalmar a bola para áreas seguras e a controlar a velocidade do rebote.',
    it:
      'Aiuta a deviare le parate verso zone sicure e a controllare la velocità della respinta.',
    'zh-TW': '撲救時更容易將球擋向安全區域，並控制反彈速度。',
    ko: '선방할 때 공을 안전한 곳으로 쳐내기 쉬워지고 튕겨 나가는 공의 속도를 더 잘 제어합니다.',
  },
  Incisive_Pass: {
    fr:
      'Améliore la précision des passes en profondeur, l’effet des passes enroulées et la vitesse des passes de précision.',
    de:
      'Steilpässe werden präziser, angeschnittene Pässe erhalten mehr Effet und Präzisionspässe werden schneller.',
    ja: 'スルーパスの精度、カーブをかけるパスの曲がり方、精密パスの球速が向上する。',
    zh: '直塞更精准，弧线传球的弧度更大，精准传球的球速更快。',
    es:
      'Mejora la precisión de los pases al hueco, el efecto de los pases curvos y la velocidad del pase de precisión.',
    'pt-BR':
      'Melhora a precisão dos passes em profundidade, a curva dos passes com efeito e a velocidade dos passes de precisão.',
    it:
      'Migliora la precisione dei filtranti, l’effetto dei passaggi a giro e la velocità dei passaggi di precisione.',
    'zh-TW': '直塞更精準，弧線傳球弧度更大，精準傳球球速更快。',
    ko: '스루 패스의 정확도, 휘어지는 패스의 회전, 정밀 패스의 속도가 향상됩니다.',
  },
  Pinged_Pass: {
    fr:
      'Les passes au sol sont plus rapides sans rendre le contrôle plus difficile pour le destinataire.',
    de:
      'Flache Pässe sind schneller, ohne die Ballannahme für den Empfänger zu erschweren.',
    ja: 'グラウンダーパスの球速が上がっても、受け手のトラップは難しくならない。',
    zh: '地面传球速度更快，接球队员仍能轻松控球。',
    es: 'Pases rasos más rápidos sin dificultar el control al receptor.',
    'pt-BR':
      'Passes rasteiros mais rápidos, sem dificultar o domínio de quem recebe.',
    it:
      'Passaggi rasoterra più veloci senza rendere più difficile il controllo per chi riceve.',
    'zh-TW': '地面傳球速度更快，接球者仍可輕鬆控球。',
    ko: '땅볼 패스가 빨라지며 받는 선수의 볼 컨트롤은 어려워지지 않습니다.',
  },
  Long_Ball_Pass: {
    fr:
      'Les passes lobées et en profondeur aériennes sont plus rapides, précises et difficiles à intercepter.',
    de:
      'Hohe Pässe und hohe Steilpässe sind schneller, präziser und schwerer abzufangen.',
    ja: 'ロブパスや浮き球のスルーパスが速く、正確になり、インターセプトされにくくなる。',
    zh: '高吊传球和过顶直塞更快、更准，也更难被拦截。',
    es:
      'Pases elevados y al hueco por alto más rápidos, precisos y difíciles de interceptar.',
    'pt-BR':
      'Lançamentos e passes altos em profundidade mais rápidos, precisos e difíceis de interceptar.',
    it:
      'Passaggi alti e filtranti alti più veloci, precisi e difficili da intercettare.',
    'zh-TW': '高吊傳球和過頂直塞更快、更準，也更難被攔截。',
    ko: '로빙 패스와 로빙 스루 패스가 더 빠르고 정확하며 가로채기 어려워집니다.',
  },
  Tiki_Taka: {
    fr:
      'Améliore les passes courtes au sol et les passes difficiles en une touche. Peut utiliser le talon selon la situation.',
    de:
      'Kurze flache Pässe und schwierige Direktpässe werden präziser. In passenden Situationen wird mit der Hacke gespielt.',
    ja: '短いグラウンダーパスや難しいダイレクトパスが正確になる。場面に応じてヒールパスを使う。',
    zh: '短距离地面传球和高难度一脚传球更精准，适合时可以用脚后跟传球。',
    es:
      'Pases cortos rasos y pases difíciles al primer toque más precisos. Puede usar el tacón según la jugada.',
    'pt-BR':
      'Passes rasteiros curtos e passes difíceis de primeira mais precisos. Pode usar o calcanhar conforme a jogada.',
    it:
      'Passaggi rasoterra corti e passaggi difficili di prima più precisi. Può usare il tacco quando la giocata lo consente.',
    'zh-TW': '短地面傳球和高難度一腳傳球更精準，並能視情況用腳跟傳球。',
    ko: '짧은 땅볼 패스와 어려운 원터치 패스가 더 정확해지며 상황에 따라 뒤꿈치 패스를 합니다.',
  },
  Whipped_Pass: {
    fr: 'Les centres sont plus rapides, précis et enroulés.',
    de: 'Flanken sind schneller, präziser und haben mehr Effet.',
    ja: 'クロスが速く、正確になり、大きく曲がる。',
    zh: '传中球速更快、弧度更大，也更精准。',
    es: 'Centros más rápidos, precisos y con más efecto.',
    'pt-BR': 'Cruzamentos mais rápidos, precisos e com mais curva.',
    it: 'Cross più veloci, precisi e a effetto.',
    'zh-TW': '傳中速度更快、弧度更大，也更精準。',
    ko: '크로스가 더 빠르고 정확하며 크게 휘어집니다.',
  },
  Quick_Step: {
    fr: 'Accélère plus vite lors des sprints explosifs.',
    de: 'Beschleunigt bei explosiven Sprints schneller.',
    ja: '爆発的なスプリント中の加速が速くなる。',
    zh: '爆发冲刺时加速更快。',
    es: 'Aumenta la aceleración durante el esprint explosivo.',
    'pt-BR': 'Aumenta a aceleração em corridas explosivas.',
    it: 'Aumenta l’accelerazione durante lo scatto esplosivo.',
    'zh-TW': '爆發衝刺時加速更快。',
    ko: '폭발적인 스프린트 중 가속이 더 빠릅니다.',
  },
  Relentless: {
    fr:
      'Améliore la gestion de l’endurance. Dans FC 26, la récupération à court terme est aussi améliorée.',
    de:
      'Verbessert die Ausdauer. In FC 26 verbessert sich außerdem die kurzfristige Erholung.',
    ja: 'スタミナの管理が向上する。FC 26では短時間でのスタミナ回復にも効果がある。',
    zh: '改善体能管理。FC 26 还增强短期体力恢复。',
    es:
      'Mejora la gestión de la resistencia. En FC 26 también mejora la recuperación a corto plazo.',
    'pt-BR':
      'Melhora a gestão do fôlego. No FC 26, também favorece a recuperação a curto prazo.',
    it:
      'Migliora la gestione della resistenza. In FC 26 favorisce anche il recupero a breve termine.',
    'zh-TW': '改善體能管理。FC 26 也會提升短期體力恢復。',
    ko: '체력 소모를 줄입니다. FC 26에서는 단기 체력 회복도 빨라집니다.',
  },
  Trivela: {
    fr:
      'Facilite les passes et les tirs de l’extérieur du pied, avec moins d’erreurs sur les passes.',
    de:
      'Ermöglicht situationsabhängige Außenristpässe und -schüsse. Außenristpässe sind weniger fehleranfällig.',
    ja: '場面に応じてアウトサイドでパスやシュートを行い、アウトサイドパスのミスが減る。',
    zh: '视情况使用外脚背传球和射门，并减少外脚背传球的失误。',
    es:
      'Facilita los pases y tiros con el exterior del pie y reduce los errores.',
    'pt-BR':
      'Facilita passes e chutes de trivela e reduz erros nesses movimentos.',
    it: 'Facilita passaggi e tiri di esterno e riduce gli errori.',
    'zh-TW': '更容易以外腳背傳球與射門，並減少失誤。',
    ko: '아웃프런트 패스와 슛을 더 쉽게 사용하고 실수를 줄입니다.',
  },
  Acrobatic: {
    fr:
      'Améliore la précision des reprises de volée et permet des reprises acrobatiques.',
    de:
      'Verbessert die Präzision bei Volleys und ermöglicht akrobatische Volleys.',
    ja: 'ボレーシュートの精度が上がり、アクロバティックなボレーが使える。',
    zh: '凌空射门更精准，可以做出高难度凌空动作。',
    es: 'Voleas más precisas y acceso a remates acrobáticos.',
    'pt-BR': 'Voleios mais precisos e acesso a finalizações acrobáticas.',
    it: 'Volée più precise e possibilità di eseguire conclusioni acrobatiche.',
    'zh-TW': '凌空射門更精準，且能做出高難度凌空動作。',
    ko: '발리 슛이 더 정확하며 곡예 동작으로 발리 슛을 할 수 있습니다.',
  },
  Long_Throw: {
    fr: 'Touches plus puissantes et plus longues.',
    de: 'Einwürfe mit mehr Kraft und Reichweite.',
    ja: 'スローインの力が増し、より遠くまで投げられる。',
    zh: '界外球出手更有力，投掷距离更远。',
    es: 'Saques de banda más potentes y con mayor alcance.',
    'pt-BR': 'Arremessos laterais mais fortes e com maior alcance.',
    it: 'Rimesse laterali più potenti e lunghe.',
    'zh-TW': '界外球出手力道更強，能擲得更遠。',
    ko: '스로인이 더 강하고 멀리 나갑니다.',
  },
  Aerial: {
    fr: 'Améliore la détente et la présence physique dans les duels aériens.',
    de: 'Höhere Sprünge und mehr körperliche Präsenz bei Luftduellen.',
    ja: 'ジャンプが高くなり、空中戦で当たり負けしにくくなる。',
    zh: '提高弹跳高度和空中对抗能力。',
    es: 'Mejora el salto y la presencia física en duelos aéreos.',
    'pt-BR': 'Melhora o salto e a força física nas disputas aéreas.',
    it: 'Migliora l’elevazione e la presenza fisica nei duelli aerei.',
    'zh-TW': '提升彈跳高度與空中對抗能力。',
    ko: '점프가 높아지고 공중 경합에서 몸싸움이 강해집니다.',
  },
  Low_Driven_Shot: {
    fr: 'Améliore les finitions avec des frappes puissantes au ras du sol.',
    de: 'Verbessert Abschlüsse mit flachen, harten Schüssen.',
    ja: '低く強いシュートの決定力が向上する。',
    zh: '提升贴地低平射门的终结表现。',
    es: 'Mejora la finalización con tiros rasos potentes.',
    'pt-BR': 'Melhora a finalização com chutes rasteiros fortes.',
    it: 'Migliora le conclusioni con tiri rasoterra potenti.',
    'zh-TW': '提升貼地勁射的終結表現。',
    ko: '강한 땅볼 슛의 마무리가 향상됩니다.',
  },
  Precision_Header: {
    fr: 'Améliore le contrôle et la précision des têtes offensives.',
    de: 'Verbessert die Kontrolle und Präzision bei offensiven Kopfbällen.',
    ja: '攻撃時のヘディングのコントロールと精度が向上する。',
    zh: '提升进攻头球的控制和精度。',
    es: 'Mejora el control y la precisión de los cabezazos ofensivos.',
    'pt-BR': 'Melhora o controle e a precisão dos cabeceios ofensivos.',
    it: 'Migliora il controllo e la precisione dei colpi di testa offensivi.',
    'zh-TW': '提升進攻頭球的控制與準確度。',
    ko: '공격 헤더의 컨트롤과 정확도가 향상됩니다.',
  },
  Aerial_Fortress: {
    fr: 'Renforce les duels aériens en défense.',
    de: 'Stärkt die Luftduelle bei der Verteidigung.',
    ja: '守備時の空中戦に強くなる。',
    zh: '增强防守场景中的空中争顶表现。',
    es: 'Refuerza los duelos aéreos en defensa.',
    'pt-BR': 'Fortalece as disputas aéreas defensivas.',
    it: 'Migliora i duelli aerei in difesa.',
    'zh-TW': '提升防守時的空中爭頂能力。',
    ko: '수비 시 공중 경합 능력이 향상됩니다.',
  },
  Gamechanger: {
    fr:
      'Améliore les finitions inhabituelles, notamment les tirs de l’extérieur du pied.',
    de: 'Verbessert unkonventionelle Abschlüsse, darunter Außenristschüsse.',
    ja: 'アウトサイドシュートなど、意表を突くフィニッシュの精度が向上する。',
    zh: '提升非常规终结，包括外脚背射门。',
    es:
      'Mejora los remates poco habituales, incluidos los tiros con el exterior del pie.',
    'pt-BR':
      'Melhora finalizações pouco convencionais, incluindo chutes de trivela.',
    it:
      'Migliora le conclusioni non convenzionali, inclusi i tiri di esterno.',
    'zh-TW': '提升非慣用方式的終結能力，包括外腳背射門。',
    ko: '아웃프런트 슛 등 비정형 마무리가 향상됩니다.',
  },
  Inventive: {
    fr:
      'Améliore les passes créatives, notamment les passes de fantaisie et de l’extérieur du pied.',
    de: 'Verbessert kreative Pässe, darunter Trickpässe und Außenristpässe.',
    ja: '華麗なパスやアウトサイドパスなど、創造的なパスの精度が向上する。',
    zh: '提升创造性传球，包括花式和外脚背传球。',
    es:
      'Mejora los pases creativos, incluidos los de fantasía y con el exterior.',
    'pt-BR':
      'Melhora passes criativos, incluindo passes de efeito e de trivela.',
    it:
      'Migliora i passaggi creativi, inclusi quelli di fantasia e di esterno.',
    'zh-TW': '提升創意傳球能力，包括花式及外腳背傳球。',
    ko: '아웃프런트 및 묘기 패스 등 창의적인 패스가 향상됩니다.',
  },
  Enforcer: {
    fr: 'Aide à protéger le ballon et à résister au contact en dribblant.',
    de: 'Verbessert das Abschirmen und den Körpereinsatz beim Dribbling.',
    ja: 'ドリブル中のボールキープと接触プレーに強くなる。',
    zh: '增强盘带时的护球和身体接触能力。',
    es: 'Mejora la protección del balón y el contacto durante el regate.',
    'pt-BR': 'Melhora a proteção da bola e o contato físico durante o drible.',
    it:
      'Migliora la protezione della palla e i contatti fisici durante il dribbling.',
    'zh-TW': '提升盤帶時的護球與身體對抗能力。',
    ko: '드리블 중 공을 지키고 몸싸움하는 능력이 향상됩니다.',
  },
  Rush_Out: {
    fr:
      'Améliore les sorties du gardien et ses interventions en un contre un.',
    de:
      'Verbessert das Herauslaufen des Torwarts und sein Verhalten im Eins gegen eins.',
    ja: 'GKの飛び出しと1対1の対応が向上する。',
    zh: '增强门将出击和一对一应对表现。',
    es: 'Mejora las salidas del portero y su actuación en el uno contra uno.',
    'pt-BR': 'Melhora as saídas do goleiro e seu desempenho no um contra um.',
    it:
      'Migliora le uscite del portiere e la sua efficacia nell’uno contro uno.',
    'zh-TW': '提升守門員出擊與一對一的表現。',
    ko: '골키퍼의 전진과 일대일 대응이 향상됩니다.',
  },
  Quick_Reflexes: {
    fr: 'Améliore les réactions et les arrêts réflexes du gardien.',
    de: 'Verbessert die Reaktion des Torwarts und seine Reflexparaden.',
    ja: 'GKの反応速度が上がり、とっさのセーブが向上する。',
    zh: '增强门将反应和反射扑救表现。',
    es: 'Mejora las reacciones del portero y las paradas de reflejos.',
    'pt-BR': 'Melhora a reação do goleiro e as defesas de reflexo.',
    it: 'Migliora le reazioni del portiere e le parate d’istinto.',
    'zh-TW': '提升守門員的反應與反射撲救能力。',
    ko: '골키퍼의 반응과 반사적인 선방 능력이 향상됩니다.',
  },
  '1v1_Close_Down': {
    fr: 'En mode gardien, augmente la vitesse de course.',
    de: 'Erhöht im Torwartmodus die Laufgeschwindigkeit.',
    ja: 'GKモードで走る速度が上がる。',
    zh: '在守门员模式中，提高跑动速度。',
    es: 'En el modo de portero, aumenta la velocidad al correr.',
    'pt-BR': 'No modo de goleiro, aumenta a velocidade ao correr.',
    it: 'In modalità portiere, aumenta la velocità di corsa.',
    'zh-TW': '在守門員模式中，提高跑動速度。',
    ko: '골키퍼 모드에서 달리는 속도가 빨라집니다.',
  },
  Technical_: {
    fr:
      'Sprint contrôlé encore plus rapide et virages larges plus précis en dribblant.',
    de:
      'Erreicht beim kontrollierten Sprint noch höhere Geschwindigkeiten und dribbelt weite Kurven präziser.',
    ja: 'コントロールスプリントがさらに速くなり、ドリブル中の大きな方向転換もさらに正確になる。',
    zh: '控球冲刺速度进一步提高，盘带时的大幅转向也更精准。',
    es:
      'Alcanza una velocidad aún mayor en el esprint controlado y gira con más precisión al regatear.',
    'pt-BR':
      'Alcança uma velocidade ainda maior na corrida controlada e faz curvas com mais precisão ao driblar.',
    it:
      'Raggiunge velocità ancora maggiori nello scatto controllato e svolta con più precisione in dribbling.',
    'zh-TW': '控球衝刺速度再提高，盤帶轉向也更加精準。',
    ko: '컨트롤 스프린트의 속도가 더욱 빨라지고 드리블 중 방향 전환이 더 정확해집니다.',
  },
  Rapid_: {
    fr:
      'Sprinte encore plus vite balle au pied et commet beaucoup moins d’erreurs en poussant le ballon devant soi.',
    de:
      'Sprintet mit Ball noch schneller und macht beim Vorlegen deutlich seltener Fehler.',
    ja: 'ドリブル中のスプリントがさらに速くなり、ボールを前に出すときのミスが大きく減る。',
    zh: '带球冲刺更快，冲刺或大步趟球时的失误显著减少。',
    es:
      'Esprinta aún más rápido con el balón y comete muchos menos errores al adelantárselo.',
    'pt-BR':
      'Corre ainda mais rápido com a bola e comete muito menos erros ao adiantá-la.',
    it:
      'Scatta ancora più rapidamente con la palla e commette molti meno errori quando la allunga.',
    'zh-TW': '帶球衝刺速度再提高，衝刺或大步趟球時更不容易出錯。',
    ko: '드리블 중 스프린트가 더욱 빨라지고 공을 앞으로 밀어 놓을 때 실수가 크게 줄어듭니다.',
  },
  Flair_: {
    fr:
      'Passes et tirs spectaculaires encore plus précis. Exécute des gestes techniques lorsque la situation le permet.',
    de:
      'Trickpässe und Trickschüsse sind noch präziser. Führt in passenden Situationen besondere Bewegungen aus.',
    ja: '華麗なパスとシュートがさらに正確になり、適切な場面で華麗な動きを繰り出す。',
    zh: '花式传球和射门更加精准，并在适合时做出花式动作。',
    es:
      'Los pases y tiros de fantasía son aún más precisos. Realiza gestos vistosos cuando la jugada lo permite.',
    'pt-BR':
      'Os passes e chutes de efeito são ainda mais precisos. Faz movimentos de estilo quando a jogada permite.',
    it:
      'Passaggi e tiri di fantasia ancora più precisi. Esegue giocate spettacolari quando la situazione lo consente.',
    'zh-TW': '花式傳球與射門更加精準，並在適合時做出花式動作。',
    ko: '묘기 패스와 슛이 더욱 정확합니다. 상황이 맞으면 화려한 동작을 사용합니다.',
  },
  First_Touch_: {
    fr:
      'Contrôle le ballon avec très peu d’erreurs et enchaîne beaucoup plus vite avec un dribble maîtrisé.',
    de:
      'Macht bei der Ballannahme kaum Fehler und geht deutlich schneller und kontrollierter ins Dribbling über.',
    ja: 'トラップのミスがほとんどなく、より速く安定してドリブルへ移れる。',
    zh: '停球失误极少，能更快、更稳地衔接盘带。',
    es:
      'Comete muy pocos errores en la recepción y pasa al regate mucho más rápido y con más control.',
    'pt-BR':
      'Quase não erra ao dominar a bola e passa ao drible muito mais rápido e com mais controle.',
    it:
      'Commette pochissimi errori allo stop e passa al dribbling molto più velocemente e con maggior controllo.',
    'zh-TW': '停球失誤極少，可更快、更穩地銜接盤帶。',
    ko: '볼을 받을 때 실수가 거의 없고 훨씬 빠르고 안정적으로 드리블로 전환합니다.',
  },
  Trickster_: {
    fr:
      'Permet davantage de gestes techniques exclusifs au sol et en levant le ballon. Améliore fortement l’agilité en dribble latéral.',
    de:
      'Ermöglicht mehr exklusive Spezialbewegungen am Boden und in der Luft. Seitwärtsdribblings werden deutlich wendiger.',
    ja: '地上と浮き球の独自スキルムーブが増え、横方向のドリブルが大幅に機敏になる。',
    zh: '可以使用更多独特的地面和挑球花式动作，横向盘带更加灵活。',
    es:
      'Permite más movimientos de habilidad exclusivos por bajo y elevando el balón. Aumenta mucho la agilidad en el regate lateral.',
    'pt-BR':
      'Permite mais dribles exclusivos com a bola no chão ou no ar. Aumenta bastante a agilidade ao driblar lateralmente.',
    it:
      'Consente più mosse abilità esclusive a terra e alzando la palla. Aumenta molto l’agilità nel dribbling laterale.',
    'zh-TW': '能做出更多獨特的地面與挑球花式動作，橫向盤帶時更靈活。',
    ko: '지상 및 공을 띄우는 고유 개인기가 늘어나고 옆으로 이동하며 드리블할 때 훨씬 민첩합니다.',
  },
  Press_Proven_: {
    fr:
      'Garde le ballon très près du pied en trottinant et le protège beaucoup mieux contre les adversaires plus puissants.',
    de:
      'Führt den Ball beim lockeren Laufen besonders eng am Fuß und schirmt ihn deutlich besser gegen kräftigere Gegner ab.',
    ja: 'ジョギング中のドリブルでボールを足元にぴったりつけ、力の強い相手からも大幅に守りやすくなる。',
    zh: '慢跑盘带时把球控制得更贴近脚边，更有效地抵挡强壮对手的逼抢。',
    es:
      'Control muy ajustado al regatear a ritmo de trote y una protección mucho más eficaz ante rivales más fuertes.',
    'pt-BR':
      'Controle muito próximo ao driblar no trote e proteção bem mais eficaz contra adversários mais fortes.',
    it:
      'Controllo molto stretto durante la corsa leggera e protezione molto più efficace contro avversari più forti.',
    'zh-TW': '慢跑盤帶時把球控制得更貼近腳邊，更有效抵擋強壯對手的逼搶。',
    ko: '가볍게 달리며 드리블할 때 공을 발에 바짝 붙이고 힘이 센 상대에게서 훨씬 더 잘 지킵니다.',
  },
  Jockey_: {
    fr:
      'Augmente la vitesse maximale du déplacement défensif rapide et accélère nettement la transition vers le sprint.',
    de:
      'Erhöht das Höchsttempo bei schnellen Abwehrbewegungen und beschleunigt den Übergang zum Sprint deutlich.',
    ja: '高速のジョッキー移動の最高速度が上がり、スプリントに大幅に早く切り替えられる。',
    zh: '提高快速跟防的最高速度，大幅加快转为冲刺的速度。',
    es:
      'Aumenta la velocidad máxima del desplazamiento defensivo rápido y acelera mucho la transición al esprint.',
    'pt-BR':
      'Aumenta a velocidade máxima da contenção rápida e agiliza muito a transição para a corrida.',
    it:
      'Aumenta la velocità massima dei movimenti difensivi rapidi e accelera molto la transizione allo scatto.',
    'zh-TW': '提升衝刺跟防的最高速度，並大幅加快轉為衝刺的速度。',
    ko: '빠른 견제 이동의 최고 속도가 높아지고 스프린트로 훨씬 빠르게 전환합니다.',
  },
  Block_: {
    fr:
      'Augmente encore la portée des contres et améliore leurs chances de réussite.',
    de:
      'Erhöht die Reichweite bei Blocks noch weiter und verbessert die Erfolgschancen.',
    ja: 'ブロックの範囲がさらに広がり、成功しやすくなる。',
    zh: '封堵范围进一步扩大，封堵成功率提高。',
    es:
      'Alcanza aún más distancia al bloquear y mejora las probabilidades de éxito.',
    'pt-BR':
      'Alcança uma distância ainda maior ao bloquear e aumenta as chances de sucesso.',
    it:
      'Ha una portata ancora maggiore nelle respinte e aumenta le probabilità di successo.',
    'zh-TW': '封堵範圍更廣，成功率也更高。',
    ko: '블록 범위가 더욱 넓어지고 성공 확률이 높아집니다.',
  },
  Intercept_: {
    fr:
      'Augmente encore la portée des interceptions et facilite la conservation du ballon.',
    de:
      'Erhöht die Reichweite beim Abfangen von Pässen noch weiter und erleichtert die anschließende Ballkontrolle.',
    ja: 'インターセプトの範囲がさらに広がり、奪ったボールを保持しやすくなる。',
    zh: '拦截范围进一步扩大，拦截后更容易保住球权。',
    es:
      'Alcanza aún más distancia al interceptar y facilita conservar el balón.',
    'pt-BR':
      'Alcança uma distância ainda maior em interceptações e facilita manter a posse.',
    it:
      'Ha una portata ancora maggiore negli intercetti e aiuta a mantenere il possesso.',
    'zh-TW': '攔截範圍更廣，攔截後更容易保有球權。',
    ko: '가로채기 범위가 더욱 넓어지고 성공 후 공을 소유하기 쉬워집니다.',
  },
  Anticipate_: {
    fr:
      'Améliore fortement la réussite des tacles debout et permet de stopper le ballon directement dans ses pieds.',
    de:
      'Tacklings im Stehen gelingen deutlich besser. Der Ball lässt sich dabei direkt am Fuß stoppen.',
    ja: '立ったままのタックルが大幅に成功しやすくなり、ボールを足元に止められる。',
    zh: '大幅提高站立抢断的成功率，抢断时能把球直接停在脚边。',
    es:
      'Mejora mucho el éxito de las entradas de pie y permite detener el balón a los pies al realizarlas.',
    'pt-BR':
      'Melhora muito o sucesso dos desarmes em pé e permite parar a bola junto aos pés ao executá-los.',
    it:
      'Migliora molto l’efficacia dei contrasti in piedi e permette di fermare la palla ai propri piedi.',
    'zh-TW': '大幅提高站立搶斷成功率，搶斷時能直接將球停在腳邊。',
    ko: '스탠딩 태클 성공률이 크게 높아지고 태클 시 공을 발밑에 멈출 수 있습니다.',
  },
  Slide_Tackle_: {
    fr:
      'Augmente fortement la portée des tacles glissés et permet de stopper le ballon dans ses pieds.',
    de:
      'Grätschen haben deutlich mehr Reichweite. Der Ball lässt sich dabei direkt am Fuß stoppen.',
    ja: 'スライディングタックルの範囲が大幅に広がり、ボールを足元に止められる。',
    zh: '大幅扩大滑铲范围，滑铲时能把球直接停在脚边。',
    es:
      'Aumenta mucho el alcance de la entrada deslizante y permite detener el balón a los pies.',
    'pt-BR':
      'Aumenta bastante o alcance do carrinho e permite parar a bola perto dos pés.',
    it:
      'Aumenta molto la portata del contrasto in scivolata e permette di fermare la palla ai propri piedi.',
    'zh-TW': '大幅擴大滑鏟範圍，滑鏟時能直接把球停在腳邊。',
    ko: '슬라이딩 태클 범위가 크게 넓어지고 공을 발밑에 멈출 수 있습니다.',
  },
  Bruiser_: {
    fr: 'Augmente encore la puissance des tacles avec contact physique.',
    de: 'Noch mehr Kraft bei Tacklings mit Körpereinsatz.',
    ja: '体を使ったタックルの強さがさらに増す。',
    zh: '进一步提高身体对抗式抢断的力量。',
    es: 'Aumenta aún más la fuerza en las entradas con contacto físico.',
    'pt-BR': 'Aumenta ainda mais a força nos desarmes com contato físico.',
    it: 'Aumenta ulteriormente la forza nei contrasti fisici.',
    'zh-TW': '進一步提升使用身體接觸來搶斷的力量。',
    ko: '몸싸움이 수반되는 태클이 더욱 강해집니다.',
  },
  Finesse_Shot_: {
    fr:
      'Tirs en finesse beaucoup plus rapides, avec un effet maximal et une précision exceptionnelle.',
    de:
      'Angeschnittene Schüsse werden deutlich schneller und mit maximalem Effet sowie außergewöhnlicher Präzision ausgeführt.',
    ja: 'コントロールシュートが大幅に速くなり、最大のカーブと非常に高い精度を発揮する。',
    zh: '搓射出脚大幅加快，弧度最大且非常精准。',
    es:
      'Tiros colocados mucho más rápidos, con efecto máximo y precisión excepcional.',
    'pt-BR':
      'Chutes colocados muito mais rápidos, com curva máxima e precisão excepcional.',
    it:
      'Tiri a giro molto più rapidi, con massimo effetto e precisione eccezionale.',
    'zh-TW': '搓射出腳大幅加快，弧度最大且極為精準。',
    ko: '감아차기가 훨씬 빠르고 최대한 휘어지며 정확도가 뛰어납니다.',
  },
  Chip_Shot_: {
    fr: 'Lobs encore plus rapides, avec une précision exceptionnelle.',
    de:
      'Lupfer werden noch schneller und außergewöhnlich präzise ausgeführt.',
    ja: 'ループシュートがさらに速く、非常に正確になる。',
    zh: '挑射出脚更快，准确度极高。',
    es: 'Vaselinas aún más rápidas y con una precisión excepcional.',
    'pt-BR': 'Cavadinhas ainda mais rápidas e com precisão excepcional.',
    it: 'Pallonetti ancora più rapidi e con precisione eccezionale.',
    'zh-TW': '挑射出腳更快，準確度極高。',
    ko: '칩슛이 더욱 빠르고 정확도가 뛰어납니다.',
  },
  Power_Shot_: {
    fr:
      'Exécute les frappes puissantes beaucoup plus vite et augmente nettement la vitesse du ballon.',
    de:
      'Führt Powerschüsse deutlich schneller aus und steigert die Ballgeschwindigkeit erheblich.',
    ja: 'パワーシュートの動作が大幅に速くなり、ボールの速度も大きく上がる。',
    zh: '大力射门出脚显著加快，球速显著提高。',
    es:
      'Ejecuta los tiros potentes mucho más rápido y aumenta notablemente la velocidad del balón.',
    'pt-BR':
      'Executa os chutes potentes muito mais rápido e aumenta bastante a velocidade da bola.',
    it:
      'Esegue i tiri potenti molto più rapidamente e aumenta notevolmente la velocità della palla.',
    'zh-TW': '大力射門出腳大幅加快，球速也顯著提升。',
    ko: '파워 슛을 훨씬 빠르게 차며 공의 속도가 크게 높아집니다.',
  },
  Dead_Ball_: {
    fr:
      'Coups de pied arrêtés à la vitesse, à l’effet et à la précision exceptionnels. La trajectoire prévisualisée atteint sa longueur maximale.',
    de:
      'Standards mit außergewöhnlichem Tempo, Effet und Präzision. Die Flugbahnvorschau erreicht ihre maximale Länge.',
    ja: 'セットプレーの球速、カーブ、精度が大幅に向上し、弾道の予測線が最長になる。',
    zh: '定位球的球速、弧度和准确度极高，球路预览线达到最长。',
    es:
      'Velocidad, efecto y precisión excepcionales a balón parado. La trayectoria prevista alcanza su longitud máxima.',
    'pt-BR':
      'Velocidade, curva e precisão excepcionais em bolas paradas. A prévia da trajetória fica no comprimento máximo.',
    it:
      'Velocità, effetto e precisione eccezionali nei calci piazzati. L’anteprima della traiettoria raggiunge la lunghezza massima.',
    'zh-TW': '定位球的球速、弧度與準確度極高，球路預覽線達到最長。',
    ko: '세트피스의 속도와 회전, 정확도가 뛰어나고 궤적 안내선이 최대 길이로 표시됩니다.',
  },
  Power_Header_: {
    fr: 'Têtes d’une puissance et d’une précision maximales.',
    de: 'Kopfbälle mit maximaler Kraft und Präzision.',
    ja: 'ヘディングの強さと精度が最大になる。',
    zh: '头球力量和准确度达到最高。',
    es: 'Remates de cabeza con potencia y precisión máximas.',
    'pt-BR': 'Cabeceios com força e precisão máximas.',
    it: 'Colpi di testa con potenza e precisione massime.',
    'zh-TW': '頭球力量與準確度達到最高。',
    ko: '헤더의 파워와 정확도가 최대가 됩니다.',
  },
  Far_Throw_: {
    fr:
      'En mode gardien, la portée et la prise de balle s’améliorent nettement en fin de match.',
    de:
      'Im Torwartmodus verbessern sich Reichweite und Ballsicherheit gegen Spielende deutlich.',
    ja: 'GKモードで試合終盤の守備範囲とキャッチ能力が大幅に向上する。',
    zh: '在守门员模式中，临近比赛结束时大幅提高扑救范围和接球能力。',
    es:
      'En el modo de portero, aumenta mucho el alcance y el manejo del balón hacia el final del partido.',
    'pt-BR':
      'No modo de goleiro, aumenta muito o alcance e o controle da bola perto do fim da partida.',
    it:
      'In modalità portiere, migliora notevolmente portata e presa verso la fine della partita.',
    'zh-TW': '在守門員模式中，接近比賽結束時大幅提升撲救範圍與接球能力。',
    ko: '골키퍼 모드에서 경기 막바지에 도달 범위와 볼 처리 능력이 크게 향상됩니다.',
  },
  Footwork_: {
    fr:
      'En mode gardien, améliore nettement la vitesse et les réactions en un contre un.',
    de:
      'Im Torwartmodus verbessern sich Tempo und Reaktion im Eins gegen eins deutlich.',
    ja: 'GKモードで1対1のスピードと反応が大幅に向上する。',
    zh: '在守门员模式中，大幅提高一对一时的移动速度和反应。',
    es:
      'En el modo de portero, aumenta mucho la velocidad y la reacción en el uno contra uno.',
    'pt-BR':
      'No modo de goleiro, aumenta muito a velocidade e a reação no um contra um.',
    it:
      'In modalità portiere, migliora notevolmente velocità e reattività nell’uno contro uno.',
    'zh-TW': '在守門員模式中，大幅提升一對一時的移動速度與反應。',
    ko: '골키퍼 모드에서 일대일 상황의 속도와 반응이 크게 향상됩니다.',
  },
  Cross_Claimer_: {
    fr:
      'En mode gardien, améliore nettement les réflexes et les réactions sur les coups de pied arrêtés adverses.',
    de:
      'Im Torwartmodus verbessern sich Reflexe und Reaktionen bei gegnerischen Standards deutlich.',
    ja: 'GKモードで相手のセットプレーに対する反応と反射神経が大幅に向上する。',
    zh: '在守门员模式中，大幅提高应对对方定位球时的反应能力。',
    es:
      'En el modo de portero, aumenta mucho los reflejos y la reacción ante el balón parado del rival.',
    'pt-BR':
      'No modo de goleiro, aumenta muito os reflexos e reações nas bolas paradas do adversário.',
    it:
      'In modalità portiere, migliora notevolmente riflessi e reazioni sui calci piazzati avversari.',
    'zh-TW': '在守門員模式中，大幅提升面對對方定位球時的反應。',
    ko: '골키퍼 모드에서 상대 세트피스에 대한 반사 신경과 반응이 크게 향상됩니다.',
  },
  '1v1_Close_Down_': {
    fr: 'En mode gardien, augmente fortement la vitesse de course.',
    de: 'Erhöht im Torwartmodus die Laufgeschwindigkeit deutlich.',
    ja: 'GKモードで走る速度が大幅に上がる。',
    zh: '在守门员模式中，大幅提高跑动速度。',
    es: 'En el modo de portero, aumenta mucho la velocidad al correr.',
    'pt-BR': 'No modo de goleiro, aumenta muito a velocidade ao correr.',
    it: 'In modalità portiere, aumenta molto la velocità di corsa.',
    'zh-TW': '在守門員模式中，大幅提高跑動速度。',
    ko: '골키퍼 모드에서 달리는 속도가 크게 빨라집니다.',
  },
  Far_Reach_: {
    fr:
      'En mode gardien, augmente fortement la portée et la détente sur les tirs de l’extérieur de la surface.',
    de:
      'Im Torwartmodus verbessern sich Reichweite und Sprungkraft bei Schüssen von außerhalb des Strafraums deutlich.',
    ja: 'GKモードでペナルティーエリア外からのシュートを止める際、守備範囲とジャンプ力が大幅に向上する。',
    zh: '在守门员模式中，大幅提高扑救禁区外射门时的范围与弹跳能力。',
    es:
      'En el modo de portero, aumenta mucho el alcance y el salto al parar tiros desde fuera del área.',
    'pt-BR':
      'No modo de goleiro, aumenta muito o alcance e o salto ao defender chutes de fora da área.',
    it:
      'In modalità portiere, migliora notevolmente estensione ed elevazione nelle parate sui tiri da fuori area.',
    'zh-TW': '在守門員模式中，大幅提升撲救禁區外射門時的範圍與彈跳能力。',
    ko: '골키퍼 모드에서 페널티 지역 밖의 슛을 막을 때 도달 범위와 점프력이 크게 향상됩니다.',
  },
  Incisive_Pass_: {
    fr:
      'Passes en profondeur bien plus précises, passes enroulées à l’effet maximal et passes de précision à la vitesse maximale.',
    de:
      'Deutlich präzisere Steilpässe, maximaler Effet bei angeschnittenen Pässen und Höchsttempo bei Präzisionspässen.',
    ja: 'スルーパスの精度が大幅に上がり、カーブをかけるパスの曲がり方と精密パスの球速が最大になる。',
    zh: '直塞更加精准，弧线传球弧度最大，精准传球速度达到最高。',
    es:
      'Pases al hueco mucho más precisos, pases curvos con efecto máximo y pases de precisión a máxima velocidad.',
    'pt-BR':
      'Passes em profundidade muito mais precisos, passes com curva máxima e passes de precisão em velocidade máxima.',
    it:
      'Filtranti molto più precisi, passaggi a giro con effetto massimo e passaggi di precisione alla massima velocità.',
    'zh-TW': '直塞更加精準，弧線傳球弧度最大，精準傳球球速達到最高。',
    ko: '스루 패스는 훨씬 정확하고 휘어지는 패스의 회전과 정밀 패스의 속도가 최대가 됩니다.',
  },
  Pinged_Pass_: {
    fr:
      'Les passes au sol sont beaucoup plus rapides sans compliquer le contrôle du destinataire.',
    de:
      'Flache Pässe sind deutlich schneller, ohne die Ballannahme für den Empfänger zu erschweren.',
    ja: 'グラウンダーパスの球速が大幅に上がっても、受け手のトラップは難しくならない。',
    zh: '地面传球速度大幅提高，接球队员仍能轻松控球。',
    es:
      'Pases rasos mucho más rápidos sin dificultar el control al receptor.',
    'pt-BR':
      'Passes rasteiros muito mais rápidos, sem dificultar o domínio de quem recebe.',
    it:
      'Passaggi rasoterra molto più veloci senza rendere più difficile il controllo per chi riceve.',
    'zh-TW': '地面傳球速度大幅提高，接球者仍可輕鬆控球。',
    ko: '땅볼 패스가 훨씬 빨라지며 받는 선수의 볼 컨트롤은 어려워지지 않습니다.',
  },
  Long_Ball_Pass_: {
    fr:
      'Passes lobées et en profondeur aériennes beaucoup plus rapides, précises et difficiles à intercepter.',
    de:
      'Hohe Pässe und hohe Steilpässe sind deutlich schneller, präziser und schwerer abzufangen.',
    ja: 'ロブパスや浮き球のスルーパスがさらに速く、正確になり、インターセプトされにくくなる。',
    zh: '高吊传球和过顶直塞更快、更准，也更难被拦截。',
    es:
      'Pases elevados y al hueco por alto mucho más rápidos, precisos y difíciles de interceptar.',
    'pt-BR':
      'Lançamentos e passes altos em profundidade muito mais rápidos, precisos e difíceis de interceptar.',
    it:
      'Passaggi alti e filtranti alti molto più veloci, precisi e difficili da intercettare.',
    'zh-TW': '高吊傳球和過頂直塞更快、更準，也更難被攔截。',
    ko: '로빙 패스와 로빙 스루 패스가 훨씬 빠르고 정확하며 가로채기 훨씬 어려워집니다.',
  },
  Tiki_Taka_: {
    fr:
      'Passes difficiles en une touche encore plus précises, avec des talonnades selon la situation. Passes courtes au sol exceptionnellement précises.',
    de:
      'Schwierige Direktpässe sind noch präziser. In passenden Situationen wird mit der Hacke gespielt. Kurze flache Pässe sind außergewöhnlich präzise.',
    ja: '難しいダイレクトパスがさらに正確になり、場面に応じてヒールパスを使う。短いグラウンダーパスの精度が非常に高い。',
    zh: '高难度一脚传球更加精准，适合时可以用脚后跟传球。短距离地面传球精度极高。',
    es:
      'Los pases difíciles al primer toque ganan precisión, con taconazos según la jugada. Los pases cortos rasos son excepcionalmente precisos.',
    'pt-BR':
      'Passes difíceis de primeira ganham precisão, com toques de calcanhar quando a jogada permite. Passes rasteiros curtos são excepcionalmente precisos.',
    it:
      'Passaggi difficili di prima ancora più precisi, anche di tacco quando la situazione lo consente. Passaggi rasoterra corti eccezionalmente precisi.',
    'zh-TW': '高難度一腳傳球更精準，並能視情況用腳跟傳球。短地面傳球極為精準。',
    ko: '어려운 원터치 패스가 더욱 정확해지며 상황에 따라 뒤꿈치 패스를 합니다. 짧은 땅볼 패스의 정확도가 뛰어납니다.',
  },
  Whipped_Pass_: {
    fr:
      'Centres plus rapides, précis et enroulés. Les centres tendus atteignent une puissance exceptionnelle.',
    de:
      'Flanken sind schneller, präziser und haben mehr Effet. Scharfe Flanken kommen mit außergewöhnlicher Kraft.',
    ja: 'クロスが速く、正確になり、大きく曲がる。強いクロスは非常に高い威力を発揮する。',
    zh: '传中球速更快、弧度更大，也更精准。大力传中的力量极高。',
    es:
      'Centros más rápidos, precisos y con más efecto. Los centros potentes salen con fuerza excepcional.',
    'pt-BR':
      'Cruzamentos mais rápidos, precisos e com mais curva. Cruzamentos fortes têm potência excepcional.',
    it:
      'Cross più veloci, precisi e a effetto. I cross tesi hanno una potenza eccezionale.',
    'zh-TW': '傳中速度更快、弧度更大，也更精準。大力傳中的力量極高。',
    ko: '크로스가 더 빠르고 정확하며 크게 휘어집니다. 강하게 보내는 크로스는 파워가 뛰어납니다.',
  },
  Quick_Step_: {
    fr: 'Accélère nettement plus vite lors des sprints explosifs.',
    de: 'Beschleunigt bei explosiven Sprints deutlich schneller.',
    ja: '爆発的なスプリント中の加速が大幅に速くなる。',
    zh: '爆发冲刺时的加速度大幅提高。',
    es: 'Aumenta notablemente la aceleración durante el esprint explosivo.',
    'pt-BR':
      'Aumenta significativamente a aceleração em corridas explosivas.',
    it: 'Aumenta notevolmente l’accelerazione durante lo scatto esplosivo.',
    'zh-TW': '大幅提升爆發衝刺的加速能力。',
    ko: '폭발적인 스프린트 중 가속이 크게 향상됩니다.',
  },
  Acrobatic_: {
    fr:
      'Reprises de volée beaucoup plus précises avec des reprises acrobatiques exclusives.',
    de:
      'Erheblich präzisere Volleys mit exklusiven akrobatischen Bewegungen.',
    ja: 'ボレーシュートの精度が大幅に上がり、独自のアクロバティックなボレーが使える。',
    zh: '凌空射门精度大幅提高，可以做出独特的高难度凌空动作。',
    es:
      'Voleas mucho más precisas y acceso a remates acrobáticos exclusivos.',
    'pt-BR':
      'Voleios muito mais precisos e acesso a finalizações acrobáticas exclusivas.',
    it:
      'Volée molto più precise e possibilità di eseguire conclusioni acrobatiche uniche.',
    'zh-TW': '凌空射門大幅提升準確度，且能做出獨特的高難度凌空動作。',
    ko: '발리 슛이 훨씬 정확하며 고유 곡예 동작으로 발리 슛을 할 수 있습니다.',
  },
  Long_Throw_: {
    fr: 'Touches plus puissantes, avec une portée maximale.',
    de: 'Einwürfe mit mehr Kraft und maximaler Reichweite.',
    ja: 'スローインの力が増し、最大の飛距離を出せる。',
    zh: '界外球出手更有力，投掷距离达到最大。',
    es: 'Saques de banda con más potencia y el mayor alcance posible.',
    'pt-BR': 'Arremessos laterais com mais força e alcance máximo.',
    it: 'Rimesse laterali con maggiore potenza e portata massima.',
    'zh-TW': '界外球出手力道更強，擲球距離達到最大。',
    ko: '스로인이 더 강해지고 최대 거리까지 나갑니다.',
  },
  Aerial_: {
    fr:
      'Excellente réussite dans les duels aériens en attaque comme en défense.',
    de:
      'Hohe Erfolgsquote bei Luftduellen im Angriff und in der Verteidigung.',
    ja: '攻撃時も守備時も空中戦で高い勝率を発揮する。',
    zh: '无论进攻还是防守，空中争顶的成功率都很高。',
    es: 'Gran eficacia en disputas aéreas tanto en ataque como en defensa.',
    'pt-BR': 'Grande eficácia nas disputas aéreas no ataque e na defesa.',
    it: 'Grande efficacia nei duelli aerei sia in attacco sia in difesa.',
    'zh-TW': '在進攻與防守時都有很高的空中爭頂成功率。',
    ko: '공격과 수비에서 공중 경합에 높은 확률로 이깁니다.',
  },
};

export function playStyleDescription(style: string, language: Language) {
  const copy: Partial<Record<Language, string>> | undefined = descriptions[style];
  const extended: Record<string, string> | undefined = extendedCopy(language)?.descriptions;
  return extended?.[style] ?? copy?.[language];
}
