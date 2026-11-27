/**
 * Nomes amigáveis dos sensores (o firmware envia nomes técnicos em inglês).
 * `priority` define a ordem de destaque: a estação meteorológica dos artigos
 * (DHT22, umidade do solo e pluviômetro) vem primeiro.
 */
interface SensorInfo {
  label: string
  hint: string
  priority: number
}

const temperature: SensorInfo = { label: 'Temperatura do ar', hint: 'Sensor DHT22', priority: 1 }
const humidity: SensorInfo = { label: 'Umidade do ar', hint: 'Sensor DHT22', priority: 2 }
const soil: SensorInfo = {
  label: 'Umidade do solo',
  hint: 'Indica a hora certa de irrigar',
  priority: 3,
}

const sensors: Record<string, SensorInfo> = {
  temperature,
  air_tem: temperature,
  humidity,
  air_hum: humidity,
  soil_moisture: soil,
  soil_humidity: soil,
  soil_hum: soil,
  rainfall: { label: 'Chuva', hint: 'Pluviômetro de báscula', priority: 4 },
  soil_temperature: { label: 'Temperatura do solo', hint: 'Sonda no solo', priority: 5 },
  light: { label: 'Luminosidade', hint: 'Intensidade de luz', priority: 6 },
  wind_speed: { label: 'Velocidade do vento', hint: 'Anemômetro', priority: 7 },
  wind_direction: { label: 'Direção do vento', hint: 'Biruta eletrônica', priority: 8 },
  pressure: { label: 'Pressão atmosférica', hint: 'Ajuda a prever chuva', priority: 9 },
  co2: { label: 'CO₂', hint: 'Gás carbônico no ar', priority: 10 },
  air_quality: { label: 'Qualidade do ar', hint: 'Índice geral', priority: 11 },
  pm25: { label: 'Partículas PM2.5', hint: 'Poeira fina no ar', priority: 12 },
  pm10: { label: 'Partículas PM10', hint: 'Poeira no ar', priority: 13 },
  voc: { label: 'Compostos orgânicos', hint: 'Gases voláteis (VOC)', priority: 14 },
  ozone: { label: 'Ozônio', hint: 'Gás O₃', priority: 15 },
  nitrogen_dioxide: { label: 'Dióxido de nitrogênio', hint: 'Gás NO₂', priority: 16 },
  sulfur_dioxide: { label: 'Dióxido de enxofre', hint: 'Gás SO₂', priority: 17 },
  noise: { label: 'Ruído', hint: 'Nível de som', priority: 18 },
  battery_level: { label: 'Bateria', hint: 'Carga do dispositivo', priority: 19 },
  voltage: { label: 'Tensão', hint: 'Alimentação elétrica', priority: 20 },
  current: { label: 'Corrente', hint: 'Consumo elétrico', priority: 21 },
  power: { label: 'Potência', hint: 'Consumo elétrico', priority: 22 },
  energy: { label: 'Energia', hint: 'Consumo acumulado', priority: 23 },
  altitude: { label: 'Altitude', hint: 'Altura do local', priority: 24 },
  gps_latitude: { label: 'Latitude (GPS)', hint: 'Localização', priority: 30 },
  gps_longitude: { label: 'Longitude (GPS)', hint: 'Localização', priority: 31 },
  gps_altitude: { label: 'Altitude (GPS)', hint: 'Localização', priority: 32 },
  gps_speed: { label: 'Velocidade (GPS)', hint: 'Deslocamento', priority: 33 },
  gps_accuracy: { label: 'Precisão do GPS', hint: 'Qualidade do sinal', priority: 34 },
  gps_satellites: { label: 'Satélites (GPS)', hint: 'Qualidade do sinal', priority: 35 },
  gps_hdop: { label: 'HDOP (GPS)', hint: 'Qualidade do sinal', priority: 36 },
}

/** Prioridade dos sensores "de destaque" mostrados por padrão no gráfico. */
export const HIGHLIGHT_PRIORITY = 4

const normalize = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')

export function sensorInfo(name: string): SensorInfo {
  const known = sensors[normalize(name)]
  if (known) return known
  const text = name.replace(/[_-]+/g, ' ').trim()
  return { label: text.charAt(0).toUpperCase() + text.slice(1), hint: '', priority: 50 }
}
