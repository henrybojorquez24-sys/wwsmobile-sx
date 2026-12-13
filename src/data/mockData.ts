import { Contact, Message, StatusStory, CodeMatch, IntentSimulation } from '../types';

export const INITIAL_CONTACTS: Contact[] = [
  {
    id: 'eta-ai',
    name: 'WWSMobile SX',
    phone: 'IA Oficial WWSMobile SX',
    avatar: '/public/assets/aistudio/Meta_AI_sai_logo_transparent_20261106_022746_37f859d2.png',
    status: 'online',
    about: '★ Asistente Inteligente · /imagine · /animate · /search · Matrix Neón 60 FPS',
    unreadCount: 1,
    pinned: true,
    lastMessage: {
      text: '★ Escribe /imagine para generar imágenes ciberpunk o /animate para darles vida en la matriz neón con **WWSMobile SX**.',
      timestamp: '14:30',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'sofia',
    name: 'Sofía Valenzuela (Chromium Android)',
    phone: '+34 612 345 678',
    avatar: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    status: 'online',
    about: 'Working on Android Chromium intent security & WebApk 🚀',
    unreadCount: 2,
    pinned: true,
    lastMessage: {
      text: 'Revisé la búsqueda de código: IntentHandler.java tiene 6 coincidencias para WWSMobile SX!',
      timestamp: '14:24',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'chromium-team',
    name: 'Grupo Chromium Core Devs 🌐',
    phone: '+1 650 555 0199',
    avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
    status: 'online',
    about: 'Chromium Android & Web Navigation discussion',
    unreadCount: 0,
    pinned: true,
    isGroup: true,
    groupMembers: ['Sofía', 'Carlos', 'Marcos', 'Lucía', 'Tú'],
    lastMessage: {
      text: 'Marcos: Se actualizó el aviso de inicio de sesión de Google en source.chromium.org',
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
    about: 'Mobile web & deep link performance enthusiast',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: '¿Probaste el generador de enlaces wa.me con el scheme de WWSMobile SX?',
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
    about: 'Engineering Manager · Code Search & Web Intent Standards',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: 'El patch para IntentHandler pasó todos los tests de Android 15.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  },
  {
    id: 'marcos',
    name: 'Marcos Rivera (Security)',
    phone: '+52 55 1234 5678',
    avatar: '/src/assets/images/avatar_marcos_1794140295875.jpg',
    status: 'offline',
    lastSeen: 'ayer a las 20:45',
    about: 'Auditando intenciones no confiables en Chrome for Android 🛡️',
    unreadCount: 0,
    pinned: false,
    lastMessage: {
      text: 'Verifiquen que EXTRA_PARENT_INTENT no sea expuesto a aplicaciones de terceros.',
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
      text: '★ ¡Bienvenido al canal oficial de **WWSMobile SX**! Soy tu motor de inteligencia artificial con herramientas avanzadas integradas en el entorno Matrix neón.',
      timestamp: '14:28',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'eta-m2',
      senderId: 'me',
      text: '/imagine una ciudad ciberpunk con lluvia de código Matrix verde neón y símbolos de Android',
      timestamp: '14:29',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'eta-m3',
      senderId: 'eta-ai',
      text: '🎨 **WWSMobile SX Imagine Engine**: He generado la escena en el ciberespacio con iluminación volumétrica verde neón (#00ff66) y perspectiva holográfica.',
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
      text: '★ Escribe /imagine para generar imágenes ciberpunk o /animate para darles vida en la matriz neón con **WWSMobile SX**.',
      timestamp: '14:30',
      isOutgoing: false,
      status: 'read',
    },
  ],
  sofia: [
    {
      id: 'm1',
      senderId: 'sofia',
      text: '¡Hola! ¿Viste el aviso en Chromium Code Search sobre el inicio de sesión con Google?',
      timestamp: '14:15',
      isOutgoing: false,
      status: 'read',
      reactions: [{ emoji: '👀', count: 1 }],
    },
    {
      id: 'm2',
      senderId: 'me',
      text: 'Sí, justo lo estaba revisando: "Durante los próximos días, implementaremos el inicio de sesión con Google para la búsqueda de código de Chromium. Si experimenta algún problema al iniciar sesión, infórmelo aquí."',
      timestamp: '14:18',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'm3',
      senderId: 'sofia',
      text: 'Exacto. Y si buscas "WWSMobile SX" en chromium/src main, el primer archivo clave es chrome/android/java/src/org/chromium/chrome/browser/IntentHandler.java.',
      timestamp: '14:20',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'm4',
      senderId: 'sofia',
      text: 'Aparece marcado como "1 de 6 partidos" (coincidencias) en el visor de código.',
      timestamp: '14:22',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'm5',
      senderId: 'me',
      text: '¡Increíble! ¿Qué gestiona exactamente IntentHandler para WWSMobile SX?',
      timestamp: '14:23',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'm6',
      senderId: 'sofia',
      text: 'Revisé la búsqueda de código: IntentHandler.java tiene 6 coincidencias para WWSMobile SX! Controla el lanzamiento seguro de la app externa, comprueba el paquete com.wwsmobilesx y evita spoofing de intents.',
      timestamp: '14:24',
      isOutgoing: false,
      status: 'read',
      type: 'code',
      codeSnippet: {
        language: 'java',
        code: `public static final String PACKAGE_WWSMOBILE = "com.wwsmobilesx";\n\nif (isClientIntent(intent)) {\n    sanitizeIntentForExternalApp(intent);\n    return launchExternalApp(context, intent);\n}`,
      },
    },
  ],
  'chromium-team': [
    {
      id: 'ct1',
      senderId: 'lucia',
      text: 'Recordatorio para el equipo: revisen las intenciones de navegación externa en Android.',
      timestamp: '11:00',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'ct2',
      senderId: 'carlos',
      text: 'Muchos usuarios comparten enlaces de WWSMobile SX Web y wa.me desde la barra de direcciones de Chrome.',
      timestamp: '11:45',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'ct3',
      senderId: 'marcos',
      text: 'Marcos: Se actualizó el aviso de inicio de sesión de Google en source.chromium.org. No olviden verificar https://issues.chromium.org/457696388',
      timestamp: '13:50',
      isOutgoing: false,
      status: 'read',
    },
  ],
  carlos: [
    {
      id: 'c1',
      senderId: 'carlos',
      text: '¡Hola! ¿Estás usando el generador de enlaces de WWSMobile SX?',
      timestamp: '12:00',
      isOutgoing: false,
      status: 'read',
    },
    {
      id: 'c2',
      senderId: 'me',
      text: 'Sí, configuré el formato estándar https://wa.me/<numero>?text=<mensaje>',
      timestamp: '12:05',
      isOutgoing: true,
      status: 'read',
    },
    {
      id: 'c3',
      senderId: 'carlos',
      text: '¿Probaste el generador de enlaces wa.me con el scheme wwsmobilesx://send?',
      timestamp: '12:08',
      isOutgoing: false,
      status: 'read',
    },
  ],
  lucia: [
    {
      id: 'l1',
      senderId: 'lucia',
      text: 'El patch para IntentHandler pasó todos los tests de Android 15.',
      timestamp: 'Ayer',
      isOutgoing: false,
      status: 'read',
    },
  ],
  marcos: [
    {
      id: 'm_s1',
      senderId: 'marcos',
      text: 'Verifiquen que EXTRA_PARENT_INTENT no sea expuesto a aplicaciones de terceros.',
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
    caption: '¡Depurando intents en Chromium Android 🛠️! IntentHandler.java funcionando al 100%.',
    imageUrl: '/src/assets/images/avatar_sofia_1794140295693.jpg',
    color: '#00a884',
  },
  {
    id: 's2',
    contactId: 'carlos',
    contactName: 'Carlos Méndez',
    contactAvatar: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    timestamp: 'Hace 2 horas',
    caption: 'Probando deep links de WWSMobile SX y WebApk en Android 15 📱',
    imageUrl: '/src/assets/images/avatar_carlos_1794140295791.jpg',
    color: '#3b82f6',
  },
  {
    id: 's3',
    contactId: 'lucia',
    contactName: 'Lucía Tanaka',
    contactAvatar: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    timestamp: 'Hace 5 horas',
    caption: 'Gran sesión de revisión de código en Google Open Source Chromium 🌟',
    imageUrl: '/src/assets/images/avatar_lucia_1794140296282.jpg',
    color: '#8b5cf6',
  },
];

export const CHROMIUM_WHATSAPP_MATCHES: CodeMatch[] = [
  {
    lineNumber: 42,
    lineContent: 'public static final String PACKAGE_WWSMOBILE = "com.wwsmobilesx";',
    contextSnippet: '// Package name of the WWSMobile SX app Chrome hands chat links off to.',
    description: 'Definición del paquete oficial com.wwsmobilesx en IntentHandler.java.',
  },
  {
    lineNumber: 48,
    lineContent: 'private static final String HOST_WA_ME = "wa.me";',
    contextSnippet: 'private static final String HOST_WWSMOBILE_COM = "wwsmobilesx.com";',
    description: 'Hosts oficiales de WWSMobile SX (wa.me y wwsmobilesx.com) validados por Chromium.',
  },
  {
    lineNumber: 55,
    lineContent: 'public static boolean isClientLink(GURL url) {',
    contextSnippet: 'Decides whether a link should be handed to WWSMobile SX instead of being loaded in a tab.',
    description: 'Validador robusto de enlaces web de WWSMobile SX (http/https, dominio exacto o subdominios válidos).',
  },
  {
    lineNumber: 78,
    lineContent: 'public static Intent createClientIntent(GURL url) {',
    contextSnippet: 'Builds the intent that opens a chat link inside the WWSMobile SX package.',
    description: 'Constructor seguro de intent con extras de confianza de Chromium.',
  },
  {
    lineNumber: 94,
    lineContent: 'public static boolean isLaunchedByClient(Intent intent) {',
    contextSnippet: 'True when the intent was launched by WWSMobile SX opening a link.',
    description: 'Verificador de entrada para determinar si el navegador fue abierto por WWSMobile SX.',
  },
];

export const INTENT_SIMULATIONS: IntentSimulation[] = [
  {
    id: 'wa-chat-link',
    title: 'Enlace Directo wa.me (Click to Chat)',
    action: 'android.intent.action.VIEW',
    dataUri: 'https://wa.me/34612345678?text=Hola%20desde%20Chromium',
    packageName: 'com.whatsapp',
    extras: {
      'android.intent.extra.REFERRER': 'android-app://org.chromium.chrome',
      'com.android.chrome.from_open_in_browser': 'true',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'IntentHandler verifica el dominio wa.me y delega el intent a la app de WhatsApp instalada en Android.',
  },
  {
    id: 'wa-custom-scheme',
    title: 'Esquema Nativo whatsapp://send',
    action: 'android.intent.action.VIEW',
    dataUri: 'whatsapp://send?phone=34678901234&text=Revisi%C3%B3n%20de%20c%C3%B3digo',
    packageName: 'com.whatsapp',
    extras: {
      'org.chromium.chrome.browser.parent_component': 'org.chromium.chrome.browser.ChromeTabbedActivity',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'El protocolo custom whatsapp:// es interceptado por ExternalNavigationHandler y lanzado con IntentUtils.safeStartActivity.',
  },
  {
    id: 'wa-share-text',
    title: 'Compartir Pestaña a WhatsApp (Send Tab)',
    action: 'android.intent.action.SEND',
    dataUri: '',
    packageName: 'com.whatsapp',
    extras: {
      'android.intent.extra.TEXT': 'Mira este commit en Chromium: https://source.chromium.org',
      'android.intent.extra.SUBJECT': 'Chromium Code Search',
    },
    expectedResult: 'dispatched_to_whatsapp',
    explanation: 'Chromium emite un intent ACTION_SEND con tipo text/plain dirigido al paquete com.whatsapp.',
  },
  {
    id: 'spoofing-test',
    title: 'Intento de Spoofing con EXTRA_PARENT_INTENT',
    action: 'android.intent.action.VIEW',
    dataUri: 'content://malicious.provider/exploit',
    packageName: 'com.unknown.app',
    extras: {
      'com.android.chrome.parent_intent': 'Intent { act=android.intent.action.MAIN }',
      'com.google.chrome.transition_type': '1',
    },
    expectedResult: 'sanitized',
    explanation: 'IntentHandler detecta que la firma del origen no es interna de Chrome y elimina EXTRA_PARENT_INTENT por seguridad.',
  },
];

export const CHROMIUM_SOURCE_CODE = `// Copyright 2015 The Chromium Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

package org.chromium.chrome.browser;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Pair;

import org.chromium.base.ContextUtils;
import org.chromium.base.IntentUtils;
import org.chromium.base.Log;
import org.chromium.chrome.browser.profiles.Profile;
import org.chromium.chrome.browser.tab.Tab;
import org.chromium.chrome.browser.tab.TabIdManager;
import org.chromium.chrome.browser.tab.TabLaunchType;
import org.chromium.chrome.browser.tabmodel.AsyncTabCreationParams;
import org.chromium.chrome.browser.webapps.WebappActivity;
import org.chromium.url.GURL;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** Handles all browser-related intents. */
public class IntentHandler {
    private static final String TAG = "IntentHandler";

    /** Tab ID to use when creating a new tab. */
    private static final String EXTRA_TAB_ID = "com.android.chrome.tab_id";

    /** The tab id of the parent tab, if any. */
    public static final String EXTRA_PARENT_TAB_ID = "com.android.chrome.parent_tab_id";

    /** The intent to retrieve the parent activity from. */
    public static final String EXTRA_PARENT_INTENT = "com.android.chrome.parent_intent";

    /** Page transition type is only set internally by a first-party app. */
    public static final String EXTRA_PAGE_TRANSITION_TYPE = "com.google.chrome.transition_type";

    /** Package name of the WhatsApp app Chrome hands chat links off to. */
    public static final String PACKAGE_WHATSAPP = "com.whatsapp";

    /** Entry point recorded when WhatsApp opens one of its links in Chrome. */
    public static final String EXTRA_WHATSAPP_ENTRY_POINT = "com.whatsapp.entry_point";

    /** Prefix for WebAPK packages. */
    private static final String WEBAPK_PACKAGE_PREFIX = "org.chromium.webapk.";

    /** Hosts oficiales de WhatsApp que Chrome puede entregar a la app. */
    private static final String HOST_WA_ME = "wa.me";
    private static final String HOST_WHATSAPP_COM = "whatsapp.com";

    private IntentHandler() {}

    /**
     * Decides whether a link should be handed to WhatsApp instead of being
     * loaded in a tab. Only the chat hosts are forwarded.
     */
    public static boolean isWhatsAppLink(GURL url) {
        if (url == null || !url.isValid()) return false;

        // Solo http/https. Nada de intent://, javascript:, data:, etc.
        String scheme = url.getScheme();
        if (!"http".equals(scheme) && !"https".equals(scheme)) return false;

        String host = url.getHost();
        if (TextUtils.isEmpty(host)) return false;

        // Normalizar: minúsculas y sin punto final.
        host = host.toLowerCase(Locale.US);
        if (host.endsWith(".")) {
            host = host.substring(0, host.length() - 1);
        }

        // wa.me exacto. No aceptamos subdominios de wa.me.
        if (HOST_WA_ME.equals(host)) return true;

        // whatsapp.com exacto o cualquier subdominio real.
        return HOST_WHATSAPP_COM.equals(host)
                || host.endsWith("." + HOST_WHATSAPP_COM);
    }

    /** Builds the intent that opens a chat link inside the WhatsApp package. */
    public static Intent createWhatsAppIntent(GURL url) {
        if (!isWhatsAppLink(url)) {
            throw new IllegalArgumentException("URL is not a WhatsApp link: "
                    + (url == null ? "null" : url.getSpec()));
        }

        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url.getSpec()));
        intent.setPackage(PACKAGE_WHATSAPP);
        intent.putExtra(EXTRA_WHATSAPP_ENTRY_POINT, "chrome");
        IntentUtils.addTrustedIntentExtras(intent);
        return intent;
    }

    /**
     * True when the intent was launched by WhatsApp opening a link.
     */
    public static boolean isLaunchedByWhatsApp(Intent intent) {
        if (intent == null) return false;
        return intent.hasExtra(EXTRA_WHATSAPP_ENTRY_POINT);
    }
}
`;
