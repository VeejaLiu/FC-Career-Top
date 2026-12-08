import type english from './en_GB';

export default {
  LoginComponent: {
    uploadKeyAsPassword:
      'Parece que has introducido una clave de subida. Usa la contraseña de tu cuenta o inicia sesión con Google.',
    capsLockWarning: 'El bloqueo de mayúsculas está activado',
    invalidEmail: 'Introduce un correo electrónico válido.',
    passwordRequired: 'Introduce tu contraseña.',
    invalidCredentials:
      'El correo o la contraseña son incorrectos. Inténtalo de nuevo.',
    loginFailed: 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    loginSuccessTitle: 'Sesión iniciada',
    loggedInMessage: '¡Te damos la bienvenida de nuevo, {username}!',
    VideoTutorial: 'Aprende a usar la aplicación con este vídeo',
    welcome: 'Qué bueno verte de nuevo',
    usernameEmail: 'Correo electrónico',
    usernameEmailPlaceholder: 'Tu correo electrónico',
    password: 'Contraseña',
    ForgetPasswordTooltip: 'Si olvidas tu contraseña, contáctanos por una de las vías indicadas abajo para restablecerla.',
    passwordPlaceholder: 'Tu contraseña',
    login: 'Iniciar sesión',
    registerPrompt: '¿No tienes cuenta? Regístrate',
    language: 'Idioma',
    videoPlayer: 'Reproductor de YouTube',
  },
  RegisterComponent: {
    successTitle: 'Cuenta creada',
    errorTitle: 'No se pudo completar el registro',
    registerFailed: 'No se pudo crear tu cuenta. Inténtalo de nuevo.',
    emailExists:
      'Ya hay una cuenta con este correo. Inicia sesión para continuar.',
    accountExists: 'Este correo o nombre de usuario ya está en uso.',
    rateLimited: 'Demasiados intentos. Vuelve a intentarlo más tarde.',
    title: 'Crea tu cuenta',
    text: 'Siempre gratis',
    username: 'Nombre de usuario',
    usernamePlaceholder: 'Tu nombre de usuario',
    email: 'Correo electrónico',
    emailTooltip:
      'Introduzca una dirección de correo electrónico válida. La verificación por correo electrónico está actualmente deshabilitada.',
    emailPlaceholder: 'Tu correo electrónico',
    password: 'Contraseña',
    passwordTooltip:
      'La contraseña debe contener al menos tres de los siguientes: letras mayúsculas, letras minúsculas, números o caracteres especiales, y debe tener al menos 6 caracteres.',
    passwordPlaceholder: 'Tu contraseña',
    confirmPassword: 'Confirma la contraseña',
    confirmPasswordPlaceholder: 'Repite tu contraseña',
    register: 'Registrarse',
    loginPrompt: '¿Ya tienes una cuenta? Inicia sesión',
    invalidUsername:
      'El nombre de usuario debe comenzar con una letra, tener entre 6 y 20 caracteres y solo permitir letras, números, guiones bajos y puntos.',
    invalidEmail: 'Introduzca una dirección de correo electrónico válida.',
    passwordError:
      'La contraseña debe contener al menos tres de los siguientes: letras mayúsculas, letras minúsculas, números o caracteres especiales, y debe tener al menos 6 caracteres.',
    passwordMismatch:
      'Las contraseñas no coinciden. Comprueba que sean iguales.',
    registerSuccess:
      '¡Cuenta creada! Volverás a la pantalla de inicio de sesión en 3 segundos.',
  },
  WebsiteLogoComponent: {
    title: 'FCT',
    switchVersion: 'Cambiar versión del juego',
    current: 'Actual',
    errorTitle: 'Error',
    switchError: 'No se pudo cambiar la versión del juego. Inténtalo de nuevo.',
  },
  Navbar: {
    MobileSaves: 'Partidas',
    MobilePlayers: 'Jugadores',
    MobileSetup: 'Conectar',
    CareerHub: 'Gestión de partidas',
    Language: 'Idioma',
    MyAccount: 'Mi cuenta',
    PlayersList: 'Jugadores',
    PlayerDetail: 'Detalle',
    PlayersTrends: 'Tendencias',
    Settings: 'Ajustes',
    GetStarted: 'Primeros pasos',
    VisitGithub: 'Visitar GitHub',
    JoinDiscord:
      'Únase a nuestro servidor Discord para obtener ayuda/comentarios/informar errores/sugerencias, o simplemente chatee con nosotros.',
    SwitchLanguage: 'Cambiar a inglés',
    Hello: 'Hola, ',
    Logout: 'Cerrar sesión',
    ErrorTitle: 'Error',
    Guest: 'Invitado',
    LogoutFailed: 'No se pudo cerrar sesión. Inténtalo de nuevo.',
  },
  AsyncState: {
    error:
      'No se pudieron cargar datos. Comprueba tu conexión y vuelve a intentarlo.',
    retry: 'Reintentar',
    loading: 'Cargando…',
  },
  NoDataComponent: {
    prefix: 'No hay nada que mostrar todavía. Visita nuestro',
    getStartedPage: 'Primeros pasos',
    suffix: 'para comenzar su viaje.',
    message: 'Aún no hay datos. Ve a {guide} para empezar.',
  },
  PlayerTrendsPage: {
    search: 'Buscar por nombre o ID',
    searchPlaceholder: 'Nombre o ID',
    position: 'Filtrar por posición',
    all: 'Todos',
    compact: { FOR: 'DEL', MID: 'MED', DEF: 'DEF', GK: 'POR' },
    empty: 'Ningún jugador coincide con los filtros.',
    FOR: 'Delanteros',
    MID: 'Centrocampistas',
    DEF: 'Defensas',
    GK: 'Porteros',
  },
  PlayerListTable: {
    sort: 'Ordenar jugadores',
    name: 'Nombre',
    age: 'Edad',
    position: 'Pos.',
    overall: 'GRL',
    SkillMovesAndWeakFoot: 'FIL / PM',
    SkillMoves: 'FIL',
    SkillMovesTooltip: 'Filigranas',
    WeakFoot: 'PM',
    WeakFootTooltip: 'Pierna mala',
    potential: 'POT',
    overallRankingTips:
      'El jugador ocupa el puesto {ranking} en valoración general entre los de su posición ({position}).',
    potentialRankingTips:
      'El jugador ocupa el puesto {ranking} en potencial entre los de su posición ({position}).',
  },
  PlayerDetailPage: {
    Profile: {
      Birthday: 'Fecha de nacimiento',
      DoubleYellow: 'Doble amarilla',
      AverageAttribute: 'Promedio de atributos',
      CopyNewScript:
        'Copia y ejecuta el último script de Primeros pasos para recoger más datos del jugador.',
      Yes: 'Sí',
      No: 'No',
      Profile: 'Perfil del jugador',
      Reputation: 'Reputación internacional',
      BodyType: 'Complexión',
      RealFace: 'Rostro real',
      Gender: 'Género',
      Male: 'Hombre',
      Female: 'Mujer',
      Nationality: 'Nacionalidad (ID del juego)',
      SecondNationality: 'Segunda nacionalidad (ID del juego)',
      AccelerationType: 'Tipo de aceleración',
      DerivedNote:
        'Las etiquetas calculadas utilizan reglas verificadas para esta versión del juego. Un guión significa que el editor no proporcionó los datos.',
      SoFIFAReference: 'Ver la referencia original de SoFIFA',
      Roles: 'Familiaridad con el rol',
      NoRolesInVersion:
        'FC 24 usa índices de trabajo. Los roles de FC IQ se introdujeron en FC 25.',
      NotAvailable:
        'Este editor no proporcionó los datos en la última instantánea.',
      NoRoles: 'No se registraron roles mejorados.',
      HiddenTraits: 'Rasgos ocultos y de IA',
      NoTraits: 'No se registraron rasgos ocultos.',
      UnknownBits:
        'Se han conservado bits de rasgos no reconocidos en los datos capturados.',
      Contract: 'Club y contrato',
      Joined: 'Fecha de incorporación',
      ContractUntil: 'Contrato válido hasta',
      Wage: 'Salario',
      ReleaseClause: 'Cláusula de rescisión',
      Value: 'Valor de mercado',
      Jersey: 'Dorsal',
      Club: 'Club / ID del juego',
      MoneyNote:
        'Los importes se muestran en las unidades del juego. Se usan los valores de tu partida de Carrera.',
      CareerState: 'Estado en Carrera',
      DatabaseOverall: 'Valoración de la base de datos',
      DynamicOverall: 'Valoración dinámica',
      BaselineOverall: 'Valoración de referencia',
      GrowthProfile: 'Perfil de crecimiento (ID del juego)',
      SquadRank: 'Clasificación del equipo',
      Form: 'Forma',
      Morale: 'Moral',
      Fitness: 'Partido fitness',
      Injury: 'Lesión (ID del juego)',
      InjuryDays: 'Duración de la lesión',
      CareerNote:
        'Los datos de los nuevos sistemas del modo Carrera solo aparecen cuando Live Editor los proporciona. La valoración de la base de datos y la dinámica se muestran por separado.',
      OtherCareerFields: 'Otros datos del modo Carrera',
      SeasonStats: 'Estadísticas de la temporada actual',
      NoMatches: 'Aún no se han registrado estadísticas de competición.',
      Competition: 'Competencia',
      Appearances: 'Aplicaciones',
      Goals: 'Objetivos',
      Assists: 'Asistencias',
      Average: 'Clasificación',
      CleanSheets: 'Sábanas limpias',
      Saves: 'Guarda',
      Conceded: 'Concedido',
      Yellow: 'Amarillo',
      Red: 'Rojo',
      MOTM: 'MOTM',
      SeasonNote:
        'Las estadísticas provienen de la API de la temporada actual de Live Editor. Algunos campos y competiciones pueden estar incompletos; Los valores no se estiman.',
      GameCode: 'Juego ID',
      Lean: 'magro',
      Normal: 'Normal',
      Stocky: 'Fornido',
      Explosive: 'Explosivo',
      Lengthy: 'Largo',
      Controlled: 'Controlado',
      Calculated: 'Calculado',
    },
    BasicInfo: {
      PlayerID: 'ID',
      Age: 'Edad',
      Skills: 'Movimientos de habilidad',
      WeakFoot: 'Pierna mala',
      Foot: 'Pie',
      Height: 'Altura',
      Weight: 'Peso',
      AttackingWorkRate: 'Trabajo ofensivo',
      DefensiveWorkRate: 'Trabajo defensivo',
      PlayerName: 'Nombre',
      OverallRating: 'GRL',
      Potential: 'POT',
    },
    Attributes: {
      Pace: 'Ritmo',
      Acceleration: 'Aceleración',
      SprintSpeed: 'Velocidad de sprint',
      Shooting: 'Tiro',
      AttackingPosition: 'Posicionamiento ofensivo',
      Finishing: 'Definición',
      ShotPower: 'Potencia de tiro',
      LongShots: 'Tiros lejanos',
      Volleys: 'Voleas',
      Penalties: 'Penaltis',
      Passing: 'Pase',
      Vision: 'Visión',
      Crossing: 'Centros',
      FKAccuracy: 'Precisión de faltas',
      ShortPass: 'Pase corto',
      LongPass: 'Pase largo',
      Curve: 'Efecto',
      Dribbling: 'Regate',
      Agility: 'Agilidad',
      Balance: 'Balance',
      Reactions: 'Reacciones',
      BallControl: 'Control del balón',
      Composure: 'Compostura',
      Defending: 'Defensa',
      Interceptions: 'Intercepciones',
      HeadingAccuracy: 'Precisión de cabeza',
      DefensiveAwareness: 'Conciencia defensiva',
      StandingTackle: 'Entrada normal',
      SlidingTackle: 'Entrada deslizante',
      Physical: 'Físico',
      Jumping: 'Salto',
      Stamina: 'Resistencia',
      Strength: 'Fuerza',
      Aggression: 'Agresividad',
      Goalkeeping: 'Portería',
      GKDiving: 'Estirada',
      GKHandling: 'Blocaje',
      GKKicking: 'Saque',
      GKReflexes: 'Reflejos',
      GKPositioning: 'Colocación',
    },
  },
  SettingsPage: {
    Appearance: 'Apariencia',
    AppearanceSystem: 'Seguir el sistema',
    AppearanceLight: 'Claro',
    AppearanceDark: 'Oscuro',
    ShowKey: 'Mostrar clave',
    HideKey: 'Ocultar clave',
    SettingsDescription:
      'Administra tu cuenta, tus métodos de inicio de sesión y tus notificaciones.',
    AccountDescription: 'Sus datos personales y métodos de inicio de sesión.',
    GoogleConnected: 'Vinculado',
    GoogleNotConnected: 'Sin vincular',
    GoogleConnectedDescription:
      'Google está conectado. Puedes usarlo para iniciar sesión.',
    GoogleConnectDescription:
      'Conecte Google para iniciar sesión más fácilmente.',
    LoginMethods: 'Métodos de inicio de sesión',
    PasswordLogin: 'Inicio de sesión con contraseña',
    PasswordDescription:
      'Utilice su correo electrónico y contraseña para iniciar sesión.',
    GoogleOnlyDescription:
      'Esta cuenta utiliza Google. No se necesita contraseña.',
    NotEnabled: 'No habilitado',
    NotificationsDescription: 'Elija qué cambios de reproductor desea conocer.',
    KeyDescription:
      'Conecta Live Editor para subir los datos de tus jugadores.',
    RegenerateKey: 'Regenerar',
    KeyPrivateNote:
      'Mantenga esta clave privada y úsela solo en el script de su juego.',
    KeyRegenerateNotice:
      'Tu antigua llave dejará de funcionar. Copie un nuevo script de Introducción después de la regeneración.',
    KeyRefreshSuccess: 'Clave regenerada',
    LogoutDescription: 'Cierre sesión en este dispositivo.',
    LogoutFailed: 'No se puede cerrar sesión. Por favor inténtalo de nuevo.',
    Loading: 'Cargando…',
    LoadFailed: 'No se puede cargar. Por favor inténtalo de nuevo.',
    Retry: 'Reintentar',
    SaveFailed: 'No se puede guardar. Por favor inténtalo de nuevo.',
    Cancel: 'Cancelar',
    Settings: 'Ajustes',
    APISecretKey: 'Clave secreta API',
    ClickToCopy: 'Haga clic para copiar su clave secreta API',
    Copy: 'Copiar',
    ClickToRefresh:
      'Haga clic para actualizar su clave secreta API; esto invalidará su clave anterior',
    Refresh: 'Actualizar',
    CopySuccessMessage: 'Clave secreta copiada al portapapeles',
    FailedToCopyMessage:
      'No se pudo copiar la clave secreta al portapapeles; inténtelo de nuevo',
    DoNotShareSecretKey:
      'Advertencia: ¡No compartas tu clave secreta con nadie!',
    Notifications: 'Notificaciones',
    EnableNotifications: 'Habilitar notificaciones',
    PlayerOverallPotentialUpdate: 'Reproductor Ovr/Pot Actualizar',
    PlayerSkillMoveUpdate:
      'Actualización de movimientos de habilidad del jugador',
    PlayerWeakFootUpdate: 'Actualización sobre el pie débil del jugador',
    AccountInfo: 'Información de la cuenta',
    AccountUnverifiedWarningBanner:
      'Su dirección de correo electrónico no está verificada. Haga clic en el botón a continuación para verificar su dirección de correo electrónico para que podamos confirmar su identidad.',
    AccountUsername: 'Nombre de usuario',
    AccountEmail: 'Correo electrónico',
    AccountEmailVerified: 'Verificado',
    AccountEmailUnverified: 'No verificado',
    AccountEmailUnverifiedTooltip:
      'El correo electrónico no está verificado. Haga clic para enviar un correo electrónico. Le enviaremos un correo electrónico de verificación que incluye un enlace para verificar su dirección de correo electrónico.',
    AccountEmailSendTooFrequently:
      'Correo electrónico enviado con demasiada frecuencia, espere {waitSeconds} segundos',
    AccountEmailSendToast:
      'Correo electrónico de verificación enviado, verifique su correo electrónico. Si no recibe el correo electrónico, revise su carpeta de spam o contáctenos.',
    AccountChangeEmail: 'Cambiar',
    AccountChangePassword: 'Cambiar contraseña',
    AccountClickToChange: 'Haga clic para cambiar',
    OldPassword: 'Contraseña actual',
    NewPassword: 'Nueva contraseña',
    ConfirmNewPassword: 'Confirmar nueva contraseña',
    ChangePassword: 'Cambiar contraseña',
    PasswordForm: {
      InvalidFormat:
        'Elija una contraseña que cumpla con los requisitos anteriores.',
      Required: 'Este campo es obligatorio.',
      Rules:
        'Al menos 6 caracteres, utilizando al menos tres de: letras mayúsculas, letras minúsculas, números y caracteres especiales.',
      TooLong: 'No utilice más de 72 bytes.',
      Show: 'Mostrar contraseña',
      Hide: 'Ocultar contraseña',
      Cancel: 'Cancelar',
      Submitting: 'Actualizando…',
      SignInNotice:
        'Deberá iniciar sesión nuevamente después de cambiar su contraseña.',
      SuccessTitle: 'Contraseña actualizada',
      SuccessDescription: 'Inicie sesión nuevamente con su nueva contraseña.',
      SignIn: 'Iniciar sesión',
      TryAgain:
        'No se pudo actualizar su contraseña. Comprueba tu conexión y vuelve a intentarlo.',
      RateLimited: 'Demasiados intentos. Inténtelo de nuevo más tarde.',
      SessionExpired:
        'Su sesión ha caducado. Inicie sesión nuevamente para cambiar su contraseña.',
    },
    ChangePasswordNotification: {
      ErrorTitle: 'Error',
      INVALID_PASSWORD: 'Por favor complete todos los campos',
      PASSWORD_MISMATCH:
        'La nueva contraseña y la confirmación de contraseña no coinciden',
      INCORRECT_OLD_PASSWORD: 'La contraseña anterior es incorrecta',
      USER_NOT_FOUND: 'Usuario no encontrado',
      PASSWORD_SAME_AS_OLD:
        'La nueva contraseña es la misma que la anterior. Por favor prueba con otro.',
      SUCCESS: 'Éxito',
      SUCCESS_MESSAGE: 'La contraseña se cambió correctamente',
      UnknownErrorTitle: 'Error desconocido',
      UnknownErrorDescription:
        'No se pudo cambiar la contraseña. Por favor inténtalo de nuevo. Si el problema persiste, por favor contáctenos.',
    },
    Logout: 'Cerrar sesión',
    ClickToLogout: 'Haga clic aquí para cerrar sesión',
    NewEmailInputPlaceholder: 'Introduce tu nuevo correo electrónico',
    ChangeEmail: 'Cambiar correo electrónico',
    NeedVerifyEmail:
      'Debe verificar su nueva dirección de correo electrónico después de cambiarla.',
    ChangeEmailNotification: {
      ErrorTitle: 'Error',
      INVALID_EMAIL: 'Introduzca una dirección de correo electrónico válida.',
      SUCCESS: 'Éxito',
      SUCCESS_MESSAGE:
        'El correo electrónico se cambió correctamente. Por favor verifique su correo electrónico.',
      EMAIL_DUPLICATE:
        'La nueva dirección de correo electrónico ya está en uso. Por favor prueba con otro. Si el correo electrónico te pertenece, por favor contáctanos.',
      EMAIL_SAME_AS_OLD:
        'La nueva dirección de correo electrónico es la misma que la anterior. Por favor prueba con otro.',
      UnknownErrorTitle: 'Error desconocido',
      UnknownErrorDescription:
        'No se pudo cambiar el correo electrónico. Por favor inténtalo de nuevo. Si el problema persiste, por favor contáctenos.',
    },
  },
  GetStartedPage: {
    DIAGNOSTICS_NOTICE:
      'Los errores de ejecución y los datos de versión se envían automáticamente para facilitar el mantenimiento del script. Se ocultan las claves de subida y el diagnóstico cubre los últimos 30 días.',
    NEED_HELP: '¿Necesitas ayuda?',
    JOIN_DISCORD: 'Únete a la comunidad Discord',
    SCRIPT_LOADING: 'Preparando tu script…',
    SCRIPT_ERROR_HELP:
      'Verifique la versión de su juego en Configuración y su estado de inicio de sesión, luego intente nuevamente.',
    RETRY: 'Inténtalo de nuevo',
    EMAIL_UNVERIFIED: {
      Prefix:
        'No has verificado tu dirección de correo electrónico. Por favor ve a',
      SettingsPage: 'Página de configuración',
      Suffix: 'para verificar su dirección de correo electrónico primero.',
    },
    Title: 'Inicio rápido',
    STEP_1: {
      Title: '1. Abra el FC 24–27 con Live Editor.',
      DownloadLink: 'Enlace de descarga:',
    },
    STEP_2: {
      Title: '2. Ingrese al modo carrera.',
      Description: 'Ingrese primero al modo carrera FC 24–27.',
    },
    STEP_3: {
      Title: '3. Abra el script Lua',
      Description:
        'Active el editor Live en modo carrera e ingrese a la función de script Lua.',
    },
    STEP_4: {
      Title: '4. Pegue el fragmento de código a continuación',
      Description:
        'Copie el código siguiente, péguelo en el script Lua del LIVE Editor y haga clic en el botón ejecutar.',
    },
    GET_STARTED_TEXT: `
# Primeros pasos
Utilice el [FC 24](https://github.com/xAranaktu/FC-24-Live-Editor), [FC 25](https://github.com/xAranaktu/FC-25-Live-Editor), [FC 26](https://github.com/xAranaktu/FC-26-Live-Editor) o [FC 27](https://github.com/xAranaktu/FC-27-Live-Editor) Live Editor para la compilación de su juego. Su clave API personal ya está incluida en el siguiente script.
`,
    SUCCESS: 'Éxito',
    SUCCESS_MESSAGE: 'Copiado al portapapeles',
    ERROR: 'Error',
    ERROR_MESSAGE: 'No se pudo copiar. Copie manualmente el código.',
    COPY_TO_CLIPBOARD: 'Copiar al portapapeles',
    HIDE_ALL_CODE: 'Ocultar todo el código',
    SHOW_ALL_CODE: 'Mostrar todo el código',
    CODE_NOT_SHARE_WARNING:
      'Advertencia: Estos códigos contienen su clave secreta. No comparta estos códigos con otros.',
    IMPORTANT_TIPS: `
# Notas importantes
- Seleccione la versión FC correspondiente y cargue el Modo Carrera de Gerente antes de ejecutar el script. Copie un nuevo script después de cambiar su clave API o versión del juego.
- Se carga inmediatamente una instantánea del equipo inicial, seguida de instantáneas cada semana del juego. Se omiten los escuadrones incompletos; verifique el registro Live Editor si falta una carga.
- Los editores compatibles cargan directamente. Los editores FC 24 y anteriores utilizan Windows curl y archivos temporales; Puede aparecer una ventana de comando. La carpeta del juego no necesita permiso de escritura.
- FC 24 conserva su solución alternativa de fecha. Ejecute el script después de cargar su carrera y verifique las fechas mostradas.
- Crea una carrera separada para cada juego guardado y usa el guión de esa carrera. Los scripts existentes se siguen cargando en la carrera predeterminada.
- Al ejecutar este script nuevamente se reemplaza solo su propio oyente. Otros guiones en modo carrera mantienen a sus oyentes.
`,
    VIDEO_TUTORIAL_TITLE: 'Vídeotutorial',
    VIDEO_TUTORIAL_DESCRIPTION:
      'También puedes aprender a utilizar esta aplicación a través del vídeo tutorial.',
  },
  NotificationPopover: {
    FilterLabel: 'Filtrar notificaciones',
    Empty: 'Aún no hay notificaciones',
    EmptyUnread: 'No hay notificaciones no leídas',
    Title: 'Notificaciones',
    OnlyShowUnread: 'solo muestra no leídos',
    SwitchOn: 'encendido',
    SwitchOff: 'Apagado',
    MarkAllAsRead: 'Marcar todo como leído',
    FilterOption: {
      All: 'Todos',
      Overall: 'Ovr/Pot',
      SkillMove: 'Filigranas',
      WeakFoot: 'Pierna mala',
    },
  },
  NotificationItem: {
    UnknownMessageType: 'Tipo de mensaje desconocido',
    GameDate: 'Fecha en el juego',
    SkillMove: 'Filigranas',
    WeakFoot: 'Pierna mala',
    Overall: 'Ovr',
    Potential: 'Pot',
    MarkAsRead: 'Marcar como leído',
  },
} satisfies typeof english;
