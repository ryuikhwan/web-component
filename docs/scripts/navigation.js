// [파일명 또는 폴더명, 표시 이름, Markdown 명세 제공 여부(선택)] 순서로 등록합니다.
// 빈 그룹은 숨깁니다.
export const navigation = {
  Foundation: [
    ['color', 'Color'],
    ['iconography', 'Iconography'],
    ['theme', 'Theme'],
    ['token', 'Token'],
    ['typography', 'Typography']
  ],
  Actions: [
    ['button', 'Button', true],
    ['button-group', 'Button Group', true],
    ['dropdown', 'Dropdown', true],
    ['icon', 'Icon', true],
    ['modal', 'Modal', true],
    ['popover', 'Popover', true]
  ],
  'Data display': [
    ['accordion', 'Accordion'],
    ['avatar', 'Avatar'],
    ['badge', 'Badge', true],
    ['card', 'Card'],
    ['carousel', 'Carousel'],
    ['chip', 'Chip'],
    ['table', 'Table']
  ],
  Navigation: [
    ['breadcrumb', 'Breadcrumbs'],
    ['command', 'Command'],
    ['context-menu', 'Context Menu'],
    ['pagination', 'Pagination'],
    ['steps', 'Steps'],
    ['tab', 'Tab', true]
  ],
  Feedback: [
    ['alert', 'Alert'],
    ['loading', 'Loading', true],
    ['progress', 'Progress'],
    ['skeleton', 'Skeleton'],
    ['tooltip', 'Tooltip', true]
  ],
  'Data input': [
    ['calendar', 'Calendar', true],
    ['checkbox', 'Checkbox', true],
    ['combobox', 'Combobox', true],
    ['combobox-native', 'Combobox Native', true],
    ['date-picker', 'Date Picker', true],
    ['field', 'Field', true],
    ['fieldset', 'Fieldset', true],
    ['input-file', 'File Input', true],
    ['input-field', 'Input Field', true],
    ['radio', 'Radio', true],
    ['range', 'Range', true],
    ['rating', 'Rating', true],
    ['segmented', 'Segmented', true],
    ['select', 'Select', true],
    ['select-native', 'Select Native', true],
    ['switch', 'Switch', true],
    ['textarea', 'Textarea', true]
  ],
  Layout: [
    ['divider', 'Divider'],
    ['drawer', 'Drawer'],
    ['indicator', 'Indicator']
  ]
}

export const defaultPage = 'button'
