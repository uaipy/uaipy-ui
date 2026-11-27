import { useMemo, useState, type FormEvent } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button, notify } from '@uaipy/ui'

import { DashboardDialog } from '../../../components/dashboard/DashboardDialog'
import { errorMessage } from '../../../components/dashboard/QueryError'
import { useActorMutations, useActors } from '../../../hooks/use-resources'
import { deviceStatusView, deviceTypeLabel, formatRelative, lastSeen } from '../../../lib/format'
import { groupActors, type ActorGroup } from '../../../lib/merge-actors'
import { sensorInfo } from '../../../lib/sensor-labels'
import type { Actor, Device } from '../../../services/resources-service'

function rangeLabel(range: Actor['alert']) {
  return range ? `${range.min_value ?? '–'} a ${range.max_value ?? '–'}` : '—'
}

export function DeviceDetailsDialog({
  device,
  projectName,
  onClose,
}: {
  device: Device
  projectName?: string
  onClose: () => void
}) {
  const actors = useActors(device.id)
  const mutations = useActorMutations(device.id)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState('')
  // Duplicados (mesmo nome) aparecem como um sensor só; editar/remover vale para todos.
  const groups = useMemo(() => groupActors(actors.data ?? []), [actors.data])

  const saveUnit = async ({ actor, ids }: ActorGroup, unit: string) => {
    try {
      await mutations.update.mutateAsync({ ids, input: { unit_of_measurement: unit } })
      notify({
        variant: 'success',
        title: 'Unidade atualizada',
        description: `${actor.name}: ${unit}`,
      })
      setEditing('')
    } catch (error) {
      notify({
        variant: 'danger',
        title: 'Não foi possível salvar',
        description: errorMessage(error, 'Tente novamente.'),
      })
    }
  }

  const removeActor = async ({ actor, ids }: ActorGroup) => {
    try {
      await mutations.remove.mutateAsync(ids)
      notify({ variant: 'success', title: 'Sensor removido', description: actor.name })
    } catch (error) {
      notify({
        variant: 'danger',
        title: 'Não foi possível remover',
        description: errorMessage(error, 'Tente novamente.'),
      })
    }
  }

  return (
    <DashboardDialog title={device.name} description={device.description} onClose={onClose}>
      <dl className="dashboard-device-detail">
        <div>
          <dt>Status</dt>
          <dd>{deviceStatusView[device.status].label}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>{deviceTypeLabel[device.deviceType]}</dd>
        </div>
        <div>
          <dt>Projeto</dt>
          <dd>{projectName ?? '—'}</dd>
        </div>
        <div>
          <dt>Nº de série</dt>
          <dd>
            <code>{device.serialNumber}</code>
          </dd>
        </div>
        <div>
          <dt>Última comunicação</dt>
          <dd>{lastSeen(device) ? formatRelative(lastSeen(device)!) : 'Nunca enviou leituras'}</dd>
        </div>
      </dl>
      <section aria-label="Sensores do dispositivo" className="dashboard-actor-list">
        <strong>Sensores e atuadores</strong>
        {actors.isPending ? (
          <p role="status">Carregando sensores…</p>
        ) : actors.isError ? (
          <p role="alert">{errorMessage(actors.error, 'Erro ao carregar sensores.')}</p>
        ) : groups.length === 0 ? (
          <p>
            Nenhum sensor ainda. Os sensores são criados automaticamente na primeira leitura enviada
            pelo hardware (pelo nome em actor_name), ou você pode cadastrá-los aqui.
          </p>
        ) : (
          <ul>
            {groups.map((group) => {
              const { actor, ids } = group
              const info = sensorInfo(actor.name)
              return (
                <li key={actor.id} className={editing === actor.id ? 'is-editing' : undefined}>
                  <span>
                    <strong>{info.label}</strong>
                    {info.label !== actor.name && <code>{actor.name}</code>} ·{' '}
                    {actor.unit_of_measurement}
                  </span>
                  <span>
                    Alerta: {rangeLabel(actor.alert)} · Saudável: {rangeLabel(actor.health)}
                    {ids.length > 1 && ` · ${ids.length} registros mesclados`}
                  </span>
                  <span className="dashboard-actor-actions">
                    <Button
                      variant="ghost"
                      size="small"
                      aria-label={`Editar unidade de ${info.label}`}
                      aria-expanded={editing === actor.id}
                      onClick={() => setEditing(editing === actor.id ? '' : actor.id)}
                    >
                      <Pencil size={16} />
                      <span>Editar</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      className="dashboard-delete-action"
                      aria-label={`Remover ${info.label}`}
                      disabled={mutations.remove.isPending}
                      onClick={() => removeActor(group)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </span>
                  {editing === actor.id && (
                    <UnitForm
                      sensor={info.label}
                      unit={actor.unit_of_measurement}
                      pending={mutations.update.isPending}
                      onCancel={() => setEditing('')}
                      onSave={(unit) => saveUnit(group, unit)}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
      {adding ? (
        <ActorForm
          pending={mutations.create.isPending}
          onCancel={() => setAdding(false)}
          onSave={async (input) => {
            try {
              await mutations.create.mutateAsync(input)
              notify({ variant: 'success', title: 'Sensor adicionado', description: input.name })
              setAdding(false)
            } catch (error) {
              notify({
                variant: 'danger',
                title: 'Não foi possível adicionar',
                description: errorMessage(error, 'Tente novamente.'),
              })
            }
          }}
        />
      ) : (
        <div className="dashboard-dialog-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Fechar
          </Button>
          <Button type="button" onClick={() => setAdding(true)}>
            Adicionar sensor
          </Button>
        </div>
      )}
    </DashboardDialog>
  )
}

const unitSuggestions = [
  '°C',
  '%',
  'hPa',
  'ppm',
  'ppb',
  'mm',
  'lux',
  'm/s',
  'km/h',
  '°',
  'dB',
  'V',
  'A',
  'W',
  'kWh',
  'µg/m³',
]

/** Edição da unidade de medida de um sensor (vale para leituras novas e antigas). */
function UnitForm({
  sensor,
  unit,
  pending,
  onCancel,
  onSave,
}: {
  sensor: string
  unit: string
  pending: boolean
  onCancel: () => void
  onSave: (unit: string) => void
}) {
  const [value, setValue] = useState(unit)
  const trimmed = value.trim()
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (trimmed && trimmed !== unit) onSave(trimmed)
  }
  return (
    <form className="dashboard-unit-form" onSubmit={submit} aria-label={`Unidade de ${sensor}`}>
      <label>
        Unidade de medida
        <input
          autoFocus
          required
          maxLength={20}
          list="unit-suggestions"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Ex.: %"
        />
        <datalist id="unit-suggestions">
          {unitSuggestions.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      </label>
      <div className="dashboard-unit-chips" role="group" aria-label="Unidades comuns">
        {unitSuggestions.slice(0, 8).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={trimmed === option}
            onClick={() => setValue(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <p>A unidade editada aqui não é sobrescrita pelas próximas leituras do dispositivo.</p>
      <div className="dashboard-dialog-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={pending} disabled={!trimmed || trimmed === unit}>
          Salvar unidade
        </Button>
      </div>
    </form>
  )
}

type ActorInput = {
  name: string
  unit_of_measurement: string
  alert?: { min_value: number; max_value: number }
}

function ActorForm({
  pending,
  onCancel,
  onSave,
}: {
  pending: boolean
  onCancel: () => void
  onSave: (input: ActorInput) => void
}) {
  const [name, setName] = useState('')
  const [unit, setUnit] = useState('')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const alert =
      min !== '' && max !== '' ? { min_value: Number(min), max_value: Number(max) } : undefined
    onSave({ name: name.trim(), unit_of_measurement: unit.trim(), alert })
  }
  return (
    <form onSubmit={submit}>
      <label>
        Nome do sensor
        <input
          autoFocus
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: temperatura"
        />
      </label>
      <label>
        Unidade de medida
        <input
          required
          maxLength={20}
          value={unit}
          onChange={(event) => setUnit(event.target.value)}
          placeholder="Ex.: °C"
        />
      </label>
      <label>
        Alerta abaixo de
        <input
          type="number"
          step="any"
          value={min}
          onChange={(event) => setMin(event.target.value)}
          placeholder="Opcional"
        />
      </label>
      <label>
        Alerta acima de
        <input
          type="number"
          step="any"
          value={max}
          onChange={(event) => setMax(event.target.value)}
          placeholder="Opcional"
        />
      </label>
      <div className="dashboard-dialog-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={pending}>
          Salvar sensor
        </Button>
      </div>
    </form>
  )
}
