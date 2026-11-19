import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, notify } from '@uaipy/ui'

import { DashboardDialog } from '../../../components/dashboard/DashboardDialog'
import { errorMessage } from '../../../components/dashboard/QueryError'
import { useActorMutations, useActors } from '../../../hooks/use-resources'
import { deviceStatusView, deviceTypeLabel, formatRelative, lastSeen } from '../../../lib/format'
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

  const removeActor = async (actor: Actor) => {
    try {
      await mutations.remove.mutateAsync(actor.id)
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
        ) : actors.data.length === 0 ? (
          <p>
            Nenhum sensor ainda. Os sensores são criados automaticamente na primeira leitura enviada
            pelo hardware (pelo nome em actor_name), ou você pode cadastrá-los aqui.
          </p>
        ) : (
          <ul>
            {actors.data.map((actor) => (
              <li key={actor.id}>
                <span>
                  <strong>{actor.name}</strong> · {actor.unit_of_measurement}
                </span>
                <span>
                  Alerta: {rangeLabel(actor.alert)} · Saudável: {rangeLabel(actor.health)}
                </span>
                <Button
                  variant="ghost"
                  size="small"
                  className="dashboard-delete-action"
                  aria-label={`Remover ${actor.name}`}
                  disabled={mutations.remove.isPending}
                  onClick={() => removeActor(actor)}
                >
                  <Trash2 size={16} />
                </Button>
              </li>
            ))}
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
