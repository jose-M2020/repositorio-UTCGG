import { useState } from 'react';
import { FormField, fieldDescribedBy } from '@/shared/components/form/FormField';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/shared/components/ui';
import { joinKeywords } from '../../utils/projectInformation';

type RepositoryKeywordsPickerProps = {
  value: string[];
  onValueChange: (keywords: string[]) => void;
  error?: string;
};

const FIELD_ID = 'keywords';
const HINT = 'Confirma cada una con Enter o una coma.';

const includesKeyword = (keywords: string[], keyword: string) =>
  keywords.some((item) => item.toLowerCase() === keyword.toLowerCase());

export const RepositoryKeywordsPicker = ({
  value: selected,
  onValueChange,
  error,
}: RepositoryKeywordsPickerProps) => {
  const anchor = useComboboxAnchor();
  const [query, setQuery] = useState('');

  const keyword = query.trim();
  const isRepeated = includesKeyword(selected, keyword);

  // A comma, typed or pasted, confirms what comes before it.
  const handleQueryChange = (next: string) => {
    const parts = next.split(',');
    const rest = parts.pop() ?? '';
    const added = parts.reduce<string[]>((keywords, part) => {
      const candidate = part.trim();

      return candidate === '' || includesKeyword(keywords, candidate)
        ? keywords
        : [...keywords, candidate];
    }, selected);

    if (added.length > selected.length) {
      onValueChange(added);
    }

    setQuery(parts.length > 0 ? rest.trimStart() : next);
  };

  return (
    <FormField
      id={FIELD_ID}
      label="Palabras clave"
      hint={HINT}
      error={error}
      required
    >
      <input type="hidden" name="keywords" value={joinKeywords(selected)} />

      <Combobox
        multiple
        autoHighlight
        items={keyword && !isRepeated ? [keyword] : []}
        value={selected}
        onValueChange={(next: string[]) => {
          onValueChange(next);
          setQuery('');
        }}
        inputValue={query}
        onInputValueChange={handleQueryChange}
      >
        <ComboboxChips
          ref={anchor}
          className="w-full"
          aria-invalid={Boolean(error) || undefined}
          aria-label={
            selected.length > 0 ? 'Palabras clave seleccionadas' : undefined
          }
        >
          <ComboboxValue>
            {(value: string[]) => (
              <>
                {value.map((item) => (
                  <ComboboxChip key={item} aria-label={item}>
                    {item}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={FIELD_ID}
                  placeholder={
                    value.length > 0 ? '' : 'Ej. riego, sensores, agricultura'
                  }
                  aria-invalid={Boolean(error) || undefined}
                  aria-describedby={fieldDescribedBy(FIELD_ID, {
                    error,
                    hint: HINT,
                  })}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>

        <ComboboxContent anchor={anchor} className="w-(--anchor-width)">
          <ComboboxEmpty>
            {isRepeated
              ? 'Esa palabra clave ya está agregada.'
              : 'Escribe una palabra clave para agregarla.'}
          </ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                Agregar “{item}”
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FormField>
  );
};
