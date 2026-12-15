import { useState } from 'react';
import { cn } from 'cn';
import {
  FormField,
  InputField,
  SelectField,
  fieldDescribedBy,
} from '@/shared/components/form';
import type {
  PermissionGroups,
  RoleFormErrors,
  RoleFormValues,
  RoleUserTypeOption,
} from '../../types';
import { slugRoleName } from '../../utils/slugRoleName';
import { RolePermissionGroups } from './RolePermissionGroups';

type RoleFormFieldsProps = {
  errors: RoleFormErrors;
  permissionGroups: PermissionGroups;
  userTypes: RoleUserTypeOption[];
  defaults?: Pick<RoleFormValues, 'name' | 'label' | 'user_type' | 'permissions'>;
  /** Technical name is locked after create (and always for system roles). */
  nameLocked?: boolean;
  userTypeLocked?: boolean;
};

type LockedValueProps = {
  id: string;
  name: string;
  label: string;
  /** Value submitted in the hidden input. */
  value: string;
  /** Optional display text (defaults to `value`). */
  displayValue?: string;
  hint?: string;
  error?: string;
  mono?: boolean;
};

const LockedValue = ({
  id,
  name,
  label,
  value,
  displayValue,
  hint,
  error,
  mono = false,
}: LockedValueProps) => {
  const describedBy = fieldDescribedBy(id, { error, hint });
  const shown = displayValue ?? value;

  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <input type="hidden" name={name} value={value} />
      <p
        id={id}
        className={cn(
          'flex h-8 items-center rounded-lg border border-transparent bg-muted/60 px-2.5 text-sm text-muted-foreground select-none',
          mono && 'font-mono',
        )}
        aria-describedby={describedBy}
      >
        {shown || '—'}
      </p>
    </FormField>
  );
};

export const RoleFormFields = ({
  errors,
  permissionGroups,
  userTypes,
  defaults,
  nameLocked = false,
  userTypeLocked = false,
}: RoleFormFieldsProps) => {
  const [label, setLabel] = useState(defaults?.label ?? '');
  const [name, setName] = useState(defaults?.name ?? '');
  const [nameTouched, setNameTouched] = useState(false);

  const userTypeHint = userTypeLocked
    ? 'El tipo de usuario de los roles del sistema no se puede cambiar.'
    : 'Define qué perfil (académico, laboral o personal) usan los usuarios con este rol.';
  const userTypeLabel =
    userTypes.find((type) => type.value === defaults?.user_type)?.label ??
    defaults?.user_type ??
    '';
  const lockedName = defaults?.name ?? name;

  const handleLabelChange = (nextLabel: string) => {
    setLabel(nextLabel);
    if (!nameLocked && !nameTouched) {
      setName(slugRoleName(nextLabel));
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="grid shrink-0 gap-4 sm:grid-cols-2">
        <InputField
          id="label"
          name="label"
          label="Nombre"
          required
          value={label}
          onChange={(event) => handleLabelChange(event.target.value)}
          error={errors.label}
          hint="Nombre visible (listados, formularios)."
        />

        {nameLocked ? (
          <LockedValue
            id="name"
            name="name"
            label="Identificador"
            value={lockedName}
            error={errors.name}
            hint="Clave técnica; no se puede cambiar después de crear el rol."
            mono
          />
        ) : (
          <InputField
            id="name"
            name="name"
            label="Identificador"
            required
            value={name}
            onChange={(event) => {
              setNameTouched(true);
              setName(slugRoleName(event.target.value));
            }}
            error={errors.name}
            hint="Se genera desde el nombre. Solo minúsculas, números y _."
            className="font-mono text-sm"
          />
        )}

        {userTypeLocked ? (
          <LockedValue
            id="user_type"
            name="user_type"
            label="Tipo de usuario"
            value={defaults?.user_type ?? ''}
            displayValue={userTypeLabel}
            error={errors.user_type}
            hint={userTypeHint}
          />
        ) : (
          <SelectField
            id="user_type"
            name="user_type"
            label="Tipo de usuario"
            required
            defaultValue={defaults?.user_type ?? ''}
            error={errors.user_type}
            hint={userTypeHint}
            placeholder="Selecciona un tipo"
            options={userTypes.map((type) => ({
              value: type.value,
              label: type.label,
            }))}
          />
        )}
      </div>

      <RolePermissionGroups
        permissionGroups={permissionGroups}
        selected={defaults?.permissions ?? []}
        errors={errors}
      />
    </div>
  );
};
