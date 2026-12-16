import { Contact, Message, StatusStory, CodeMatch, IntentSimulation } from '../types';

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'eta-ai',
    name: 'Gameta/GIA · Minomus✹',
    phone: 'wwsmobile sxcaner · Gameta/GIA',
    avatar: '/public/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png',
    status: 'online',
    about: '★ Gameta/GIA · Minomus✹ · /imagine · /animate · /search · Matrix Neón 60 FPS',
    unreadCount: 1,
    pinned: true,
    lastMessage: {
      text: '★ Escribe /imagine para generar imágenes ciberpunk o /animate para darles vida en la matriz neón con **Gameta/GIA**.',
      timestamp: '14:30',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'sofia',
    name: 'Sofía Valenzuela (Sistemobile DC)',
    phone: '+34 612 345 678',
    avatar: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    status: 'online',
    about: 'Arquitectura Sistemobile DC · Seguridad Gadrael 🚀',
    unreadCount: 2,
    pinned: true,
    lastMessage: {
      text: 'Revisé el buscador de código: SistemobileRouter.java tiene 6 coincidencias para wwsmobile sxcaner.',
      timestamp: '14:24',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'sistemobile-team',
    name: 'Comunidad Sistemobile DC · SXcaner 🌐',
    phone: '+1 650 555 0199',
    avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
    status: 'online',
    about: 'Ecosistema Sistemobile DC, SXcaner y Gadrael',
    unreadCount: 0,
    pinned: true,
    isGroup: true,
    groupMembers: ['Sofía', 'Carlos', 'Marcos', 'Lucía', 'Tú'],
    lastMessage: {
      text: 'Marcos: Se actualizó el acceso de MSN Correo Digital en sistemobile.ai.studio',
      timestamp: '13:50',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'carlos',
    name: 'Carlos Méndez',
    phone: '+34 678 901 234',
    avatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    status: 'offline',
    lastSeen: 'hoy a las 13:15',
    about: 'Navegación móvil & enlaces directos wwsmobile sxcaner',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: '¿Probaste el generador de enlaces wa.me desde wwsmobile sxcaner?',
      timestamp: '12:08',
      isOutgoing: true,
      status: 'read',
    },
  },
  {
    id: 'lucia',
    name: 'Lucía Tanaka (Tech Lead)',
    phone: '+1 415 890 1234',
    avatar: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    status: 'online',
    about: 'Líder Técnica · Buscador de Código Sistemobile DC y Enlaces',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: 'El parche para SistemobileRouter pasó todas las pruebas de Sistemobile DC.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'marcos',
    name: 'Marcos Rivera (Gadrael)',
    phone: '+52 55 1234 5678',
    avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
    status: 'offline',
    lastSeen: 'ayer a las 20:45',
    about: 'Auditando rutas y protección Gadrael en Sistemobile 🛡️',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: 'Verifiquen que EXTRA_PARENT_ROUTE no sea expuesto a módulos externos.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  },
];

export const INITIAL_MESSAGES: Record<string, Message[]> = {
  'eta-ai': [
    {
      id: 'eta-m1',
      senderId: 'eta-ai',
      text: '★ ¡Bienvenido al canal principal de **wwsmobile sxcaner** · **Gameta/GIA**! Soy tu motor de inteligencia integrado con **Minomus✹** en el entorno Matrix neón.',
      timestamp: '14:28',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'eta-m2',
      senderId: 'me',
      text: '/imagine una ciudad ciberpunk con lluvia de código Matrix verde neón y símbolos de Minomus✹',
      timestamp: '14:29',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'eta-m3',
      senderId: 'eta-ai',
      text: '🎨 **Gameta/GIA · Minomus✹**: He generado la escena en el ciberespacio con iluminación volumétrica verde neón (#00ff66) y perspectiva holográfica.',
      timestamp: '14:30',
      isOutgoing: false,
      status: 'read',
      type: 'image',
      mediaUrl: '/public/assets/aistudio/Screenshot_2026-11-03-23-24-06-94_40deb401b9ffe8e1df2f1cc5ba480b12_e4540e44.jpg',
      reactions: [{ emoji: '🔥', count: 2 }],
    },
    {
      id: 'eta-m4',
      senderId: 'eta-ai',
      text: '★ Escribe /imagine para generar imágenes ciberpunk o /animate para darles vida en la matriz neón con **Gameta/GIA**.',
      timestamp: '14:30',
      isOutgoing: false,
      status: 'read',
    },
  ],
  sofia: [
    {
      id: 'm1',
      senderId: 'sofia',
      text: '¡Hola! ¿Viste el aviso en el Buscador de Código Sistemobile sobre el inicio de sesión con MSN Correo Digital?',
      timestamp: '14:15',
      isOutgoing: false,
      status: 'read',
      reactions: [{ emoji: '👀', count: 1 }],
    },
    {
      id: 'm2',
      senderId: 'me',
      text: 'Sí, justo lo estaba revisando: "Conectado con MSN Correo Digital para el buscador de código de Sistemobile DC y SXcaner."',
      timestamp: '14:18',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'm3',
      senderId: 'sofia',
      text: 'Exacto. Y si buscas "wwsmobile sxcaner" en sistemobile/dc/main, el primer archivo clave es sxcaner/core/org/sistemobile/dc/SistemobileRouter.java.',
      timestamp: '14:20',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'm4',
      senderId: 'sofia',
      text: 'Aparece marcado como "1 de 6 coincidencias" en el visor de código de Sistemobile DC.',
      timestamp: '14:22',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'm5',
      senderId: 'me',
      text: '¡Excelente! ¿Qué gestiona exactamente SistemobileRouter para wwsmobile sxcaner?',
      timestamp: '14:23',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'm6',
      senderId: 'sofia',
      text: 'Revisé el buscador de código: SistemobileRouter.java tiene 6 coincidencias para wwsmobile sxcaner. Controla el lanzamiento seguro con Gadrael, comprueba el paquete com.wwsmobile.sxcaner y evita redirecciones alteradas.',
      timestamp: '14:24',
      isOutgoing: false,
      status: 'read',
      type: 'code',
      codeSnippet: {
        language: 'java',
        code: `public static final String PACKAGE_SXCANER = "com.wwsmobile.sxcaner";\n\nif (isSxcanerRoute(route)) {\n    GadraelGuard.sanitizeRoute(route);\n    return launchSxcanerClient(context, route);\n}`,
      },
    },
  ],
  'sistemobile-team': [
    {
      id: 'ct1',
      senderId: 'lucia',
      text: 'Recordatorio para el equipo: revisen las rutas de navegación externa en Sistemobile DC.',
      timestamp: '11:00',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'ct2',
      senderId: 'carlos',
      text: 'Muchos usuarios comparten enlaces de wwsmobile sxcaner y wa.me directamente desde Sistemobile.',
      timestamp: '11:45',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'ct3',
      senderId: 'marcos',
      text: 'Marcos: Se actualizó el acceso de MSN Correo Digital en sistemobile.ai.studio. Revisen el panel de incidencias en https://wwsmobile.ai.studio/',
      timestamp: '13:50',
      isOutgoing: false,
      status: 'read',
    },
  ],
  carlos: [
    {
      id: 'c1',
      senderId: 'carlos',
      text: '¡Hola! ¿Estás usando el generador de enlaces de wwsmobile sxcaner?',
      timestamp: '12:00',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'c2',
      senderId: 'me',
      text: 'Sí, configuré el formato directo https://wa.me/<numero>?text=<mensaje>',
      timestamp: '12:05',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'c3',
      senderId: 'carlos',
      text: '¿Probaste el generador de enlaces wa.me desde wwsmobile sxcaner con el esquema wwsmobilesx://send?',
      timestamp: '12:08',
      isOutgoing: false,
      status: 'read',
    },
  ],
  lucia: [
    {
      id: 'l1',
      senderId: 'lucia',
      text: 'El parche para SistemobileRouter pasó todas las pruebas de Sistemobile DC.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  ],
  marcos: [
    {
      id: 'm_s1',
      senderId: 'marcos',
      text: 'Verifiquen que EXTRA_PARENT_ROUTE no sea expuesto a módulos externos.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  ],
};

export const STATUS_STORIES: StatusStory[] = [
  {
    id: 's1',
    contactId: 'sofia',
    contactName: 'Sofía Valenzuela',
    contactAvatar: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    timestamp: 'Hace 45 minutos',
    caption: '¡Depurando rutas en Sistemobile DC 🛠️! SistemobileRouter.java funcionando al 100%.',
    imageUrl: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    color: '#00a884',
  },
  {
    id: 's2',
    contactId: 'carlos',
    contactName: 'Carlos Méndez',
    contactAvatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    timestamp: 'Hace 2 horas',
    caption: 'Probando enlaces profundos de wwsmobile sxcaner y SXcaner en Sistemobile 📱',
    imageUrl: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    color: '#3b82f6',
  },
  {
    id: 's3',
    contactId: 'lucia',
    contactName: 'Lucía Tanaka',
    contactAvatar: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    timestamp: 'Hace 5 horas',
    caption: 'Gran sesión de revisión de código en Sistemobile DC · Minomus✹ 🌟',
    imageUrl: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    color: '#8b5cf6',
  },
];

export const CHROMIUM_WHATSAPP_MATCHES: CodeMatch[] = [
  {
    lineNumber: 42,
    lineContent: 'public static final String PACKAGE_SXCANER = "com.wwsmobile.sxcaner";',
    contextSnippet: '// Paquete principal de wwsmobile sxcaner gestionado por Sistemobile DC.',
    description: 'Definición del paquete com.wwsmobile.sxcaner en SistemobileRouter.java.',
  },
  {
    lineNumber: 48,
    lineContent: 'private static final String HOST_WA_ME = "wa.me";',
    contextSnippet: 'private static final String HOST_WWSMOBILE_COM = "wwsmobilesx.com";',
    description: 'Hosts directos de wwsmobile sxcaner (wa.me y wwsmobilesx.com) validados por Sistemobile DC.',
  },
  {
    lineNumber: 55,
    lineContent: 'public static boolean isSxcanerLink(SUrl url) {',
    contextSnippet: 'Decide si un enlace se entrega a wwsmobile sxcaner o se abre en Sistemobile.',
    description: 'Validador seguro de enlaces web de wwsmobile sxcaner (http/https, dominio exacto o subdominios válidos).',
  },
  {
    lineNumber: 78,
    lineContent: 'public static RouteIntent createSxcanerRoute(SUrl url) {',
    contextSnippet: 'Construye la ruta segura que abre un enlace directo dentro de wwsmobile sxcaner.',
    description: 'Constructor seguro de ruta con extras verificados por Gadrael en Sistemobile DC.',
  },
  {
    lineNumber: 94,
    lineContent: 'public static boolean isLaunchedBySxcaner(RouteIntent intent) {',
    contextSnippet: 'Verdadero cuando la navegación fue iniciada por wwsmobile sxcaner.',
    description: 'Verificador de entrada para determinar si Sistemobile fue abierto por wwsmobile sxcaner.',
  },
];

export const INTENT_SIMULATIONS: IntentSimulation[] = [
  {
    id: 'wa-chat-link',
    title: 'Enlace Directo wa.me',
    action: 'sxcaner.route.action.VIEW',
    dataUri: 'https://wa.me/34612345678?text=Hola%20desde%20Sistemobile',
    packageName: 'com.wwsmobile.sxcaner',
    extras: {
      'sxcaner.extra.REFERRER': 'app://sistemobile.dc',
      'sistemobile.dc.from_browser': 'true',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'SistemobileRouter verifica el dominio wa.me y abre el enlace directo desde wwsmobile sxcaner.',
  },
  {
    id: 'wa-custom-scheme',
    title: 'Esquema Nativo wwsmobilesx://send',
    action: 'sxcaner.route.action.VIEW',
    dataUri: 'wwsmobilesx://send?phone=34678901234&text=Revisi%C3%B3n%20de%20c%C3%B3digo',
    packageName: 'com.wwsmobile.sxcaner',
    extras: {
      'org.sistemobile.dc.parent_component': 'org.sistemobile.dc.SxcanerActivity',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'El esquema wwsmobilesx:// es validado por GadraelGuard y despachado con MinomusCore.safeStart.',
  },
  {
    id: 'wa-share-text',
    title: 'Compartir a wwsmobile sxcaner',
    action: 'sxcaner.route.action.SEND',
    dataUri: '',
    packageName: 'com.wwsmobile.sxcaner',
    extras: {
      'sistemobile.extra.TEXT': 'Mira este módulo en Sistemobile DC: https://sistemobile.ai.studio/',
      'sistemobile.extra.SUBJECT': 'Buscador Sistemobile',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'Sistemobile DC emite una ruta ACTION_SEND con tipo text/plain dirigida al paquete com.wwsmobile.sxcaner.',
  },
  {
    id: 'spoofing-test',
    title: 'Validación Gadrael contra Spoofing',
    action: 'sxcaner.route.action.VIEW',
    dataUri: 'content://malicious.provider/exploit',
    packageName: 'com.unknown.app',
    extras: {
      'org.sistemobile.dc.parent_route': 'Route { act=ACTION_MAIN }',
      'org.sistemobile.dc.transition_type': '1',
    },
    expectedResult: 'sanitized',
    explanation: 'SistemobileRouter y Gadrael detectan que el origen no pertenece a Sistemobile DC y limpian EXTRA_PARENT_ROUTE.',
  },
];

export const CHROMIUM_SOURCE_CODE = `// Copyright 2026 Sistemobile DC & wwsmobile sxcaner
// Ecosistema propio: Sistemobile · SXcaner · Gameta/GIA · Gadrael · Minomus✹

package org.sistemobile.dc.sxcaner;

import org.sistemobile.dc.core.ContextUtils;
import org.sistemobile.dc.core.GadraelGuard;
import org.sistemobile.dc.core.MinomusCore;
import org.sistemobile.dc.core.RouteIntent;
import org.sistemobile.dc.core.SUrl;
import org.sistemobile.dc.msn.MsncDigitalBridge;

import java.util.Locale;

/** Gestiona todas las rutas y enlaces del ecosistema Sistemobile DC. */
public class SistemobileRouter {
    private static final String TAG = "SistemobileRouter";

    /** Identificador interno de sesión en Sistemobile DC. */
    private static final String EXTRA_TAB_ID = "org.sistemobile.dc.tab_id";

    /** Ruta de sesión padre verificada por Gadrael. */
    public static final String EXTRA_PARENT_TAB_ID = "org.sistemobile.dc.parent_tab_id";

    /** Ruta protegida para retorno al contenedor principal. */
    public static final String EXTRA_PARENT_ROUTE = "org.sistemobile.dc.parent_route";

    /** Tipo de transición asignado internamente por Sistemobile DC. */
    public static final String EXTRA_PAGE_TRANSITION_TYPE = "org.sistemobile.dc.transition_type";

    /** Paquete principal de wwsmobile sxcaner para entrega de chats y enlaces. */
    public static final String PACKAGE_SXCANER = "com.wwsmobile.sxcaner";

    /** Punto de entrada registrado cuando wwsmobile sxcaner abre un enlace. */
    public static final String EXTRA_SXCANER_ENTRY_POINT = "com.wwsmobile.sxcaner.entry_point";

    /** Prefijo para aplicaciones web del ecosistema Sistemobile. */
    private static final String SISTEMOBILE_WEB_PREFIX = "org.sistemobile.dc.";

    /** Hosts directos que Sistemobile DC entrega a wwsmobile sxcaner. */
    private static final String HOST_WA_ME = "wa.me";
    private static final String HOST_WWSMOBILE_COM = "wwsmobilesx.com";

    private SistemobileRouter() {}

    /**
     * Decide si un enlace debe entregarse a wwsmobile sxcaner en lugar
     * de abrirse en una pestaña estándar de Sistemobile.
     */
    public static boolean isSxcanerLink(SUrl url) {
        if (url == null || !url.isValid()) return false;

        // Solo http/https. Nada de javascript:, data:, etc.
        String scheme = url.getScheme();
        if (!"http".equals(scheme) && !"https".equals(scheme)) return false;

        String host = url.getHost();
        if (host == null || host.isEmpty()) return false;

        // Normalizar: minúsculas y sin punto final.
        host = host.toLowerCase(Locale.US);
        if (host.endsWith(".")) {
            host = host.substring(0, host.length() - 1);
        }

        // wa.me exacto.
        if (HOST_WA_ME.equals(host)) return true;

        // wwsmobilesx.com exacto o subdominios verificados.
        return HOST_WWSMOBILE_COM.equals(host)
                || host.endsWith("." + HOST_WWSMOBILE_COM);
    }

    /** Construye la ruta segura que abre un enlace dentro de wwsmobile sxcaner. */
    public static RouteIntent createSxcanerRoute(SUrl url) {
        if (!isSxcanerLink(url)) {
            throw new IllegalArgumentException("URL no válida para wwsmobile sxcaner: "
                    + (url == null ? "null" : url.getSpec()));
        }

        RouteIntent intent = new RouteIntent(RouteIntent.ACTION_VIEW, url.getSpec());
        intent.setPackage(PACKAGE_SXCANER);
        intent.putExtra(EXTRA_SXCANER_ENTRY_POINT, "sistemobile_dc");
        GadraelGuard.addTrustedExtras(intent);
        return intent;
    }

    /**
     * Verdadero cuando la ruta fue iniciada desde wwsmobile sxcaner.
     */
    public static boolean isLaunchedBySxcaner(RouteIntent intent) {
        if (intent == null) return false;
        return intent.hasExtra(EXTRA_SXCANER_ENTRY_POINT);
    }
}
`;
