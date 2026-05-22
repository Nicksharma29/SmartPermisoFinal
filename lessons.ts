import { Category } from './questions';

export interface Lesson {
  id: number;
  cat: Category;
  emoji: string;
  duration: number; // minutes
  body_es: string;
  body_en: string;
  quiz_id: number;
}

export const LESSONS: Lesson[] = [
  { id:1, cat:'intersections', emoji:'🚦', duration:8, quiz_id:1,
    body_es:'En una intersección, ALGUIEN debe ceder.\n\n🔑 Reglas clave:\n• Señales y semáforos mandan siempre\n• Sin señales → cede al de la derecha\n• Peatón cruzando = prioridad absoluta\n• Emergencia con sirena = prioridad absoluta\n\n💡 Truco: piensa como un reloj — la prioridad va a la derecha.',
    body_en:'At any intersection, SOMEONE must yield.\n\n🔑 Key rules:\n• Signs & lights always rule\n• No signs → yield to the right\n• Crossing pedestrian = absolute priority\n• Emergency siren = absolute priority\n\n💡 Trick: clockwise — priority goes right.' },
  { id:2, cat:'roundabouts', emoji:'🔄', duration:6, quiz_id:7,
    body_es:'🔑 4 reglas de oro:\n1. Quien está dentro pasa primero\n2. Entra despacio, mira a la izquierda\n3. 1ª salida → carril exterior (derecho)\n4. Señaliza derecha ANTES de tu salida\n\n💡 Truco: "Dentro = primero".',
    body_en:'🔑 4 golden rules:\n1. Inside = first\n2. Enter slowly, look left\n3. 1st exit → right (outer) lane\n4. Signal right BEFORE your exit\n\n💡 Trick: "Inside = first".' },
  { id:3, cat:'signs', emoji:'🪧', duration:10, quiz_id:12,
    body_es:'Memorízalas por COLOR y FORMA:\n\n🔺 Triángulo rojo = Peligro\n🔴 Círculo rojo = Prohibición\n🔵 Círculo azul = Obligación\n🟩 Verde rectangular = Itinerario\n🟡 Rombo amarillo = Prioridad\n🟧 Naranja = Temporal (obras)\n\n💡 "Círculo rojo, no puedes. Azul, debes."',
    body_en:'Memorise by COLOUR and SHAPE:\n\n🔺 Red triangle = Danger\n🔴 Red circle = Prohibition\n🔵 Blue circle = Obligation\n🟩 Green rect. = Route info\n🟡 Yellow diamond = Priority\n🟧 Orange = Temporary (works)\n\n💡 "Red circle: can\'t. Blue: must."' },
  { id:4, cat:'speed', emoji:'⚡', duration:5, quiz_id:20,
    body_es:'Límites estándar (turismos):\n\n🏠 Zona 20: 20 km/h\n🏫 Zona escolar: 30 km/h\n🏙️ Urbano: 50 km/h\n🛤️ Servicio: 80 km/h\n🛣️ Convencional: 90 km/h\n🚀 Autopista: 120 km/h\n\n💡 Truco: 20-30-50-80-90-120.',
    body_en:'Standard limits (cars):\n\n🏠 Zone 20: 20\n🏫 School: 30\n🏙️ Urban: 50\n🛤️ Service: 80\n🛣️ Conventional: 90\n🚀 Motorway: 120\n\n💡 Memo: 20-30-50-80-90-120.' },
  { id:5, cat:'parking', emoji:'🅿️', duration:7, quiz_id:27,
    body_es:'❌ Prohibido:\n• <5m de paso de peatones\n• Doble fila (siempre)\n• Parada de taxi/bus\n• Frente a hospital/garaje\n• Cruces y rotondas\n\n✅ Permitido:\n• Zona azul con ticket\n• Plaza señalizada con P\n\n💡 Si dudas, NO aparques.',
    body_en:'❌ Forbidden:\n• <5m from crossing\n• Double parking (always)\n• Taxi/bus stops\n• Hospital/garage entry\n• Junctions & roundabouts\n\n✅ Allowed:\n• Blue zone with ticket\n• Marked P spaces\n\n💡 If in doubt, DON\'T park.' },
  { id:6, cat:'lights', emoji:'💡', duration:8, quiz_id:33,
    body_es:'🔆 Cruce: noche, túneles, lluvia, niebla\n🔦 Largas: noche, vía sin luz, sin coches cerca\n🟡 Antiniebla delanteras: visibilidad <100m\n🔴 Antiniebla traseras: visibilidad <50m\n⚠️ Emergencia: vehículo es obstáculo\n\n💡 En duda → cortas.',
    body_en:'🔆 Dipped: night, tunnels, rain, fog\n🔦 Full: night, unlit road, no cars near\n🟡 Front fog: visibility <100m\n🔴 Rear fog: visibility <50m\n⚠️ Hazards: vehicle = obstacle\n\n💡 In doubt → dipped.' },
  { id:7, cat:'emergencies', emoji:'🚑', duration:7, quiz_id:39,
    body_es:'🚨 Protocolo PAS:\n1. PROTEGER la zona (luces emergencia, triángulos a 50m)\n2. AVISAR al 112\n3. SOCORRER si sabes\n\n👕 Chaleco reflectante OBLIGATORIO al bajar.\n\n💡 No muevas heridos salvo peligro mayor.',
    body_en:'🚨 PAS protocol:\n1. PROTECT zone (hazards, triangles 50m)\n2. ALERT 112\n3. SUPPORT if trained\n\n👕 Reflective vest MANDATORY when out.\n\n💡 Don\'t move injured unless greater danger.' },
  { id:8, cat:'alcohol', emoji:'🚫', duration:6, quiz_id:42,
    body_es:'Tasas legales (aire espirado mg/l):\n• General: 0,25\n• Novel (<2 años) y profesionales: 0,15\n\n💊 Drogas: TOLERANCIA CERO\n📱 Móvil en mano: 200€ + 6 pts\n😴 Cansancio: solo parar y dormir funciona\n\n💡 Bebiste = no conduzcas. Nunca.',
    body_en:'Legal limits (breath mg/l):\n• General: 0.25\n• Novice (<2y) & pros: 0.15\n\n💊 Drugs: ZERO TOLERANCE\n📱 Phone in hand: €200 + 6 pts\n😴 Tired: only stop and sleep works\n\n💡 Drank = don\'t drive. Ever.' },
  { id:9, cat:'priorities', emoji:'⚖️', duration:7, quiz_id:47,
    body_es:'Orden de prioridad:\n1. Agente de tráfico\n2. Semáforos\n3. Señales\n4. Marcas viales\n5. Reglas generales (derecha)\n\n🚒 Sirenas + luces = prioridad absoluta\n🚸 Peatón en paso = prioridad absoluta\n🚂 Tren = prioridad absoluta',
    body_en:'Priority order:\n1. Traffic officer\n2. Lights\n3. Signs\n4. Road markings\n5. General rules (right)\n\n🚒 Sirens + lights = absolute\n🚸 Pedestrian = absolute\n🚂 Train = absolute' },
  { id:10, cat:'distance', emoji:'📏', duration:5, quiz_id:52,
    body_es:'⏱️ Regla de los 2 segundos:\nCuando el coche delante pase un punto, debes pasarlo TÚ 2 segundos después.\n\n🌧️ Lluvia/nieve → 4 segundos\n🚚 Tras camión → más distancia (vista)\n\n💡 Tu reacción + frenada nunca son cero.',
    body_en:'⏱️ Two-second rule:\nWhen the car ahead passes a point, you should pass it 2 s later.\n\n🌧️ Rain/snow → 4 seconds\n🚚 Behind truck → more (view blocked)\n\n💡 Reaction + braking are never zero.' },
  { id:11, cat:'motorway', emoji:'🛣️', duration:8, quiz_id:56,
    body_es:'🛣️ Reglas autopista:\n• Entrada: cede paso, ajusta velocidad\n• Carril derecho = normal\n• Izquierdo = solo adelantar\n• Mínima: 60 km/h\n• Máxima: 120 km/h\n• Adelantar SIEMPRE por la izquierda\n• Arcén solo emergencia',
    body_en:'🛣️ Motorway rules:\n• Entry: yield + match speed\n• Right lane = normal\n• Left = overtake only\n• Min: 60 km/h\n• Max: 120 km/h\n• Overtake ALWAYS on left\n• Shoulder = emergency only' },
  { id:12, cat:'eco', emoji:'🌱', duration:5, quiz_id:61,
    body_es:'🌱 Conduce eficiente:\n• Sube marcha pronto (~2000 rpm)\n• Anticípate (sin frenazos)\n• Velocidad constante\n• Presión correcta neumáticos\n• AC con cabeza\n• >90 km/h → consumo dispara',
    body_en:'🌱 Drive efficient:\n• Shift up early (~2000 rpm)\n• Anticipate (no harsh braking)\n• Steady speed\n• Correct tyre pressure\n• Smart AC use\n• >90 km/h → consumption spikes' },
  { id:13, cat:'legal', emoji:'📋', duration:6, quiz_id:65,
    body_es:'📋 Lleva siempre:\n• Permiso de conducir vigente\n• Permiso de circulación\n• Ficha ITV en regla\n• Seguro obligatorio\n\n🎯 Carnet B: empiezas con 12 puntos (8 si eres novel).\n👶 Niños: silla homologada por talla.',
    body_en:'📋 Always carry:\n• Valid driving licence\n• Vehicle registration\n• Current MOT certificate\n• Mandatory insurance\n\n🎯 B licence: start with 12 pts (8 if novice).\n👶 Children: approved seat by size.' },
  { id:14, cat:'safety', emoji:'📦', duration:7, quiz_id:301,
    body_es:'📦 CARGA Y REMOLQUES (Permiso B):\n\n• Remolque ligero ≤750 kg → permiso B suficiente\n• Remolque 750-3500 kg con conjunto ≤3500 kg → permiso B+96 (examen extra)\n• Conjunto >3500 kg → permiso BE\n\n📐 Carga:\n• Nunca sobresale lateralmente\n• Por detrás: panel V-20 reflectante (de noche +luz roja)\n• Niños: silla homologada hasta 1,35 m de altura\n\n💡 Si tapas matrícula con portabicis: replícala.',
    body_en:'📦 CARGO & TRAILERS (B licence):\n\n• Light trailer ≤750 kg → B is enough\n• Trailer 750-3500 kg, combined ≤3500 → B+96 (extra exam)\n• Combined >3500 kg → BE licence\n\n📐 Load:\n• Never exceed lateral width\n• Rear overhang: V-20 reflective panel (+red light at night)\n• Kids: approved seat until 1.35 m tall\n\n💡 If bike rack hides plate: duplicate it.' },
  { id:15, cat:'safety', emoji:'🚇', duration:6, quiz_id:311,
    body_es:'🚇 TÚNELES:\n\n✅ Antes de entrar:\n• Quitar gafas de sol\n• Encender luces de cruce SIEMPRE\n• Mantener distancia (5 m parado, 100 m en marcha)\n\n🚫 Prohibido:\n• Marcha atrás\n• Cambio de sentido\n• Detenerse salvo emergencia\n\n🔥 En incendio: apartadero, sal del coche, usa SOS.\n🛑 Atasco: motor apagado, calma.',
    body_en:'🚇 TUNNELS:\n\n✅ Before entering:\n• Remove sunglasses\n• ALWAYS turn on dipped headlights\n• Keep distance (5 m stopped, 100 m moving)\n\n🚫 Forbidden:\n• Reverse\n• U-turn\n• Stopping except emergency\n\n🔥 Fire: lay-by, exit car, use SOS phone.\n🛑 Jam: engine off, stay calm.' },
  { id:16, cat:'safety', emoji:'⛰️', duration:7, quiz_id:316,
    body_es:'⛰️ MONTAÑA:\n\n🔻 Bajadas largas:\n• NUNCA punto muerto (prohibido)\n• Usa freno motor (marcha baja)\n• No abuses del freno (sobrecalienta)\n\n🚗 Cruce en vía estrecha:\n• Quien BAJA cede a quien SUBE\n• Más fácil reanudar marcha cuesta arriba\n\n❄️ Cadenas:\n• Señal azul circular con neumático encadenado = OBLIGATORIAS',
    body_en:'⛰️ MOUNTAIN:\n\n🔻 Long descents:\n• NEVER neutral (forbidden)\n• Use engine braking (low gear)\n• Don\'t abuse brakes (overheat)\n\n🚗 Narrow road encounter:\n• Descender yields to climber\n• Easier to restart uphill\n\n❄️ Chains:\n• Blue circular sign + chained tyre = MANDATORY' },
  { id:17, cat:'safety', emoji:'🛑', duration:8, quiz_id:307,
    body_es:'🛑 AVERÍA EN AUTOPISTA — Checklist:\n\n1️⃣ Luces de emergencia INMEDIATAS\n2️⃣ Desviarse al arcén derecho (si puedes)\n3️⃣ Chaleco reflectante ANTES de salir\n4️⃣ Triángulos: 1 delante + 1 detrás a 50 m\n5️⃣ Ocupantes fuera del coche, tras la valla\n6️⃣ Llamar al 112 + tu seguro\n\n⚠️ Si no puedes salir del carril: NO bajes. Hazards + 112.',
    body_en:'🛑 MOTORWAY BREAKDOWN — Checklist:\n\n1️⃣ Hazards IMMEDIATELY\n2️⃣ Pull right shoulder (if possible)\n3️⃣ Vest BEFORE exiting\n4️⃣ Triangles: 1 front + 1 rear at 50 m\n5️⃣ Passengers out, behind barrier\n6️⃣ Call 112 + your insurance\n\n⚠️ If can\'t exit lane: DON\'T exit. Hazards + 112.' },
  { id:18, cat:'eco', emoji:'🌱', duration:6, quiz_id:275,
    body_es:'🌱 ECO-CONDUCCIÓN AVANZADA:\n\n⚙️ Marchas:\n• Sube a 2000 rpm (gasolina) o 1500 (diésel)\n• Mantén marcha alta a velocidad constante\n\n🎯 Anticipa:\n• No frenes en seco — levanta el pie a tiempo\n• Aprovecha el motor para deceleraciones\n\n💨 Velocidad:\n• 90-100 km/h = óptimo\n• 120 km/h = +25% consumo vs 100\n\n🛞 Mantén presión correcta. Aire acondicionado solo si necesario.',
    body_en:'🌱 ADVANCED ECO-DRIVING:\n\n⚙️ Gears:\n• Shift up at 2000 rpm (petrol) / 1500 (diesel)\n• Keep high gear at constant speed\n\n🎯 Anticipate:\n• Don\'t brake hard — lift off in time\n• Use engine deceleration\n\n💨 Speed:\n• 90-100 km/h = optimal\n• 120 km/h = +25% fuel vs 100\n\n🛞 Keep tyre pressure. AC only if needed.' },
  { id:19, cat:'difficult', emoji:'🎯', duration:10, quiz_id:401,
    body_es:'🎯 TRAMPAS DEL EXAMEN DGT:\n\nLos errores comunes:\n• "Permitido si..." vs "Obligatorio cuando..."\n• Distinción novel vs profesional vs general\n• Excepciones del adelantamiento a ciclistas\n• Velocidad EN adelantamientos (NO se puede superar)\n• Carnet caducado vs sin carnet\n\n💡 Lee 2 veces cada pregunta. Las opciones similares suelen tener diferencias sutiles en cifras o condiciones.\n\n🎓 Estudia los matices: "siempre" vs "salvo que".',
    body_en:'🎯 DGT EXAM TRAPS:\n\nCommon errors:\n• "Allowed if..." vs "Mandatory when..."\n• Distinguishing novice / pro / general driver\n• Cyclist overtaking exceptions\n• Speed DURING overtaking (CAN\'T exceed)\n• Expired vs no licence\n\n💡 Read each question twice. Similar options often differ in small numbers or conditions.\n\n🎓 Master the nuances: "always" vs "unless".' },
];

export interface Sign {
  emoji: string;
  cat: 'prohibition' | 'warning' | 'obligation' | 'info' | 'priority';
  n_es: string; n_en: string;
  d_es: string; d_en: string;
  dgt?: string;       // key in SIGN_COMPONENTS (real DGT SVG)
  dgtArg?: number;    // optional arg (e.g. speed limit value)
}

export const SIGNS: Sign[] = [
  { dgt:'no_entry', emoji:'⛔', cat:'prohibition', n_es:'Prohibido el paso', n_en:'No entry', d_es:'Prohibido entrar en sentido contrario.', d_en:'No entry against traffic flow.' },
  { dgt:'no_overtake', emoji:'🚫', cat:'prohibition', n_es:'Prohibido adelantar', n_en:'No overtaking', d_es:'Prohibido adelantar vehículos de motor.', d_en:'No overtaking motor vehicles.' },
  { dgt:'no_parking', emoji:'🅿️', cat:'prohibition', n_es:'Prohibido aparcar', n_en:'No parking', d_es:'Prohibido estacionar en este tramo.', d_en:'No parking in this section.' },
  { dgt:'speed_limit', dgtArg:50, emoji:'⚡', cat:'prohibition', n_es:'Límite 50', n_en:'Speed limit 50', d_es:'Velocidad máxima 50 km/h.', d_en:'Max speed 50 km/h.' },
  { dgt:'no_horn', emoji:'📯', cat:'prohibition', n_es:'No tocar claxon', n_en:'No horn', d_es:'Prohibido usar señales acústicas.', d_en:'No audible signals allowed.' },
  { dgt:'no_right_turn', emoji:'↩️', cat:'prohibition', n_es:'Giro derecha prohibido', n_en:'No right turn', d_es:'Prohibido girar a la derecha.', d_en:'Right turn forbidden.' },
  { dgt:'no_stopping', emoji:'🚷', cat:'prohibition', n_es:'Parada y estac. prohibidos', n_en:'No stopping', d_es:'Prohibido detenerse y estacionar.', d_en:'No stopping or parking.' },
  { dgt:'end_speed_limit', dgtArg:50, emoji:'🔚', cat:'prohibition', n_es:'Fin límite 50', n_en:'End of limit 50', d_es:'Fin de limitación de velocidad.', d_en:'End of speed limit.' },
  { dgt:'danger_generic', emoji:'⚠️', cat:'warning', n_es:'Peligro genérico', n_en:'Danger', d_es:'Advertencia de peligro no especificado.', d_en:'Unspecified danger ahead.' },
  { dgt:'pedestrian_warn', emoji:'🚸', cat:'warning', n_es:'Paso de peatones', n_en:'Pedestrians', d_es:'Paso de peatones próximo.', d_en:'Pedestrian crossing ahead.' },
  { dgt:'animals', emoji:'🦌', cat:'warning', n_es:'Animales sueltos', n_en:'Animals', d_es:'Posibles animales en calzada.', d_en:'Animals may be on road.' },
  { dgt:'roadworks', emoji:'🔧', cat:'warning', n_es:'Obras', n_en:'Roadworks', d_es:'Obras en la vía.', d_en:'Roadworks ahead.' },
  { dgt:'slippery', emoji:'❄️', cat:'warning', n_es:'Pavimento deslizante', n_en:'Slippery', d_es:'Calzada con riesgo de deslizamiento.', d_en:'Slippery road surface.' },
  { dgt:'danger_curve_right', emoji:'↪️', cat:'warning', n_es:'Curva peligrosa derecha', n_en:'Dangerous right curve', d_es:'Curva peligrosa a la derecha.', d_en:'Dangerous curve right.' },
  { dgt:'traffic_light_warn', emoji:'🚦', cat:'warning', n_es:'Semáforo próximo', n_en:'Traffic light', d_es:'Semáforo próximo.', d_en:'Traffic light ahead.' },
  { dgt:'narrowing', emoji:'↔️', cat:'warning', n_es:'Calzada estrecha', n_en:'Road narrows', d_es:'Calzada estrecha próxima.', d_en:'Road narrows ahead.' },
  { dgt:'mandatory_roundabout', emoji:'🔄', cat:'obligation', n_es:'Glorieta obligatoria', n_en:'Roundabout', d_es:'Circulación en rotonda obligatoria.', d_en:'Roundabout mandatory.' },
  { dgt:'mandatory_straight', emoji:'⬆️', cat:'obligation', n_es:'Sentido obligatorio', n_en:'Mandatory direction', d_es:'Circula en la dirección indicada.', d_en:'Travel in indicated direction.' },
  { emoji:'🚲', cat:'obligation', n_es:'Vía ciclistas', n_en:'Bicycle lane', d_es:'Vía reservada a ciclistas.', d_en:'Cyclists only.' },
  { dgt:'yield', emoji:'🔻', cat:'priority', n_es:'Ceda el paso', n_en:'Give way', d_es:'Cede el paso a la vía principal.', d_en:'Give way to main road.' },
  { dgt:'stop', emoji:'🛑', cat:'priority', n_es:'STOP', n_en:'STOP', d_es:'Detención obligatoria + ceder paso.', d_en:'Mandatory stop + yield.' },
  { dgt:'priority_road', emoji:'💛', cat:'priority', n_es:'Calzada con prioridad', n_en:'Priority road', d_es:'Tienes prioridad en esta vía.', d_en:'You have priority on this road.' },
  { dgt:'end_priority_road', emoji:'🚫', cat:'priority', n_es:'Fin de prioridad', n_en:'End of priority', d_es:'Fin de calzada con prioridad.', d_en:'End of priority road.' },
  { dgt:'parking', emoji:'🟦', cat:'info', n_es:'Aparcamiento', n_en:'Parking', d_es:'Aparcamiento permitido.', d_en:'Parking allowed.' },
  { emoji:'🟩', cat:'info', n_es:'Autopista', n_en:'Motorway', d_es:'Inicio de autopista.', d_en:'Motorway begins.' },
  { dgt:'hospital', emoji:'🏥', cat:'info', n_es:'Hospital', n_en:'Hospital', d_es:'Hospital próximo, precaución.', d_en:'Hospital ahead, caution.' },
  { dgt:'fuel_station', emoji:'⛽', cat:'info', n_es:'Gasolinera', n_en:'Petrol station', d_es:'Estación de servicio próxima.', d_en:'Petrol station ahead.' },
  // v3.8 expanded catalog (16 more)
  { dgt:'motorway_start', emoji:'🛣️', cat:'info', n_es:'Inicio de autopista', n_en:'Motorway begins', d_es:'Inicio de autopista. Velocidad máxima 120 km/h.', d_en:'Motorway begins. Max speed 120 km/h.' },
  { dgt:'motorway_end', emoji:'🚧', cat:'info', n_es:'Fin de autopista', n_en:'Motorway ends', d_es:'Fin de autopista. Reduzca velocidad.', d_en:'Motorway ends. Reduce speed.' },
  { dgt:'no_left_turn', emoji:'↪️', cat:'prohibition', n_es:'Giro izquierda prohibido', n_en:'No left turn', d_es:'Prohibido girar a la izquierda.', d_en:'Left turn forbidden.' },
  { dgt:'no_uturn', emoji:'↩️', cat:'prohibition', n_es:'Cambio de sentido prohibido', n_en:'No U-turn', d_es:'Prohibido cambiar de sentido.', d_en:'No U-turn allowed.' },
  { dgt:'no_trucks', emoji:'🚛', cat:'prohibition', n_es:'Camiones prohibidos', n_en:'No trucks', d_es:'Prohibida la entrada a vehículos pesados.', d_en:'Heavy goods vehicles forbidden.' },
  { dgt:'no_motorcycles', emoji:'🏍️', cat:'prohibition', n_es:'Motos prohibidas', n_en:'No motorcycles', d_es:'Prohibida la entrada a motocicletas.', d_en:'Motorcycles forbidden.' },
  { dgt:'level_crossing', emoji:'🚂', cat:'warning', n_es:'Paso a nivel con barreras', n_en:'Level crossing', d_es:'Paso a nivel con barreras próximo.', d_en:'Level crossing with barriers ahead.' },
  { dgt:'children', emoji:'🧒', cat:'warning', n_es:'Niños / Zona escolar', n_en:'School / Children', d_es:'Zona escolar próxima. Reduzca velocidad.', d_en:'School zone. Reduce speed.' },
  { dgt:'cyclists_warn', emoji:'🚴', cat:'warning', n_es:'Ciclistas', n_en:'Cyclists', d_es:'Posibles ciclistas en la calzada.', d_en:'Cyclists on the road.' },
  { dgt:'bumpy_road', emoji:'〰️', cat:'warning', n_es:'Resaltos / Calzada irregular', n_en:'Bumpy road', d_es:'Calzada con resaltos o irregular.', d_en:'Bumps or uneven road.' },
  { dgt:'falling_rocks', emoji:'🪨', cat:'warning', n_es:'Desprendimientos', n_en:'Falling rocks', d_es:'Riesgo de desprendimientos.', d_en:'Risk of falling rocks.' },
  { dgt:'side_wind', emoji:'💨', cat:'warning', n_es:'Viento lateral fuerte', n_en:'Strong side wind', d_es:'Viento lateral fuerte. Sujete bien el volante.', d_en:'Strong crosswind. Hold the wheel firmly.' },
  { dgt:'end_overtake', emoji:'🔚', cat:'prohibition', n_es:'Fin prohibición adelantar', n_en:'End of no-overtaking', d_es:'Fin de la prohibición de adelantamiento.', d_en:'End of no-overtaking section.' },
  { dgt:'end_all_restrictions', emoji:'🆗', cat:'prohibition', n_es:'Fin de prohibiciones', n_en:'End of all restrictions', d_es:'Fin de todas las restricciones señalizadas.', d_en:'End of all signed restrictions.' },
  { dgt:'bus_stop', emoji:'🚌', cat:'info', n_es:'Parada de autobús', n_en:'Bus stop', d_es:'Parada de autobús. Prohibido estacionar.', d_en:'Bus stop. No parking allowed.' },
  { dgt:'one_way', emoji:'➡️', cat:'obligation', n_es:'Sentido único', n_en:'One-way street', d_es:'Calle de sentido único.', d_en:'One-way street.' },
];
