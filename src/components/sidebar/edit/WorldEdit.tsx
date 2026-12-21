import { handleChange } from '../../inputs/handleChange';
import Input from '../../inputs/Input';
import Modal from '../../inputs/Modal';
import UploadButton from '../../inputs/UploadButton';
import type { EditComponentArgs } from '../NodeEditSidebar';

export default function WorldEdit({
  id,
  data,
  updateNodeValue,
  getErrorMessage,
}: EditComponentArgs) {
  const onChange = handleChange(id, data, updateNodeValue);
  return (
    <>
      <Input
        label="Start Time"
        type="datetime-local"
        value={data.start}
        onChange={onChange('start')}
        tooltip="Start of the simulation. The first market clearing happens a few hours later."
        errorMessage={getErrorMessage('start')}
      />
      <Input
        label="End Time"
        type="datetime-local"
        value={data.end}
        onChange={onChange('end')}
        tooltip="At this time the simulation will end. Market which would clear after this time are not opened"
        errorMessage={getErrorMessage('end')}
      />
      <Input
        label="Save Frequency (hours)"
        type="number"
        value={data.save_frequency_hours}
        onChange={onChange('save_frequency_hours')}
        tooltip="How often the simulation should write results to the DB. Needed for regular feedback while the simulation is running."
        errorMessage={getErrorMessage('save_frequency_hours')}
      />
      <Input
        label="Simulation ID"
        type="text"
        value={data.simulation_id}
        onChange={onChange('simulation_id')}
        tooltip="An Identifier for the simulation - used for storing in the database"
        errorMessage={getErrorMessage('simulation_id')}
      />
      <Input
        label="Frequency"
        type="text"
        value={data.frequency}
        onChange={onChange('frequency')}
        tooltip="Simulation frequency - must be interpretable by Pandas. E.g '24h'"
        errorMessage={getErrorMessage('frequency')}
      />
      <Modal name="Forecast settings">
        <div className="my-2">
          <UploadButton
            name="Price"
            tooltip="Market price forecast used by all units. Without one, a constant price of 50 is assumed."
            uploaded={!!data.forecast_price}
            setDocumentID={onChange('forecast_price')}
          />
          {getErrorMessage('forecast_price') && (
            <div className="text-red-500">{getErrorMessage('forecast_price')}</div>
          )}
        </div>
        <div className="my-2">
          <UploadButton
            name="Residual load"
            tooltip="Residual load forecast used by all units."
            uploaded={!!data.forecast_residual_load}
            setDocumentID={onChange('forecast_residual_load')}
          />
          {getErrorMessage('forecast_residual_load') && (
            <div className="text-red-500">{getErrorMessage('forecast_residual_load')}</div>
          )}
        </div>
      </Modal>
    </>
  );
}
