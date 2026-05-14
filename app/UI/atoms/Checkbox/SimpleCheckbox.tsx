import { useState } from 'react'

interface Props {
  label?: string;
  value: string | number;
  onChange: (value: string | number) => void;
}

const Checkbox2 = ({label, value, onChange} : Props) => {
  const [isChecked, setIsChecked] = useState(false)

  const handleCheckboxChange = () => {
    setIsChecked(!isChecked)
    onChange(value)
  }

  return (
    <label className='flex items-center cursor-pointer select-none text-dark dark:text-white w-full'>
      <div className='relative'>
        <input
          type='checkbox'
          checked={isChecked}
          onChange={handleCheckboxChange}
          className='sr-only'
        />
        <div className={`box flex h-5 w-5 items-center justify-center rounded-sm border border-stroke border-[#D1D5DB] ${isChecked ? 'bg-[#1E429F]' : ''}`}>
          <span className={`${isChecked ? 'opacity-100' : 'opacity-0'}`}>
            <svg
              width='11'
              height='8'
              viewBox='0 0 11 8'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <title>Checkbox icon</title>
              <path
                d='M10.0915 0.951972L10.0867 0.946075L10.0813 0.940568C9.90076 0.753564 9.61034 0.753146 9.42927 0.939309L4.16201 6.22962L1.58507 3.63469C1.40401 3.44841 1.11351 3.44879 0.932892 3.63584C0.755703 3.81933 0.755703 4.10875 0.932892 4.29224L0.932878 4.29225L0.934851 4.29424L3.58046 6.95832C3.73676 7.11955 3.94983 7.2 4.1473 7.2C4.36196 7.2 4.55963 7.11773 4.71406 6.9584L10.0468 1.60234C10.2436 1.4199 10.2421 1.1339 10.0915 0.951972ZM4.2327 6.30081L4.2317 6.2998C4.23206 6.30015 4.23237 6.30049 4.23269 6.30082L4.2327 6.30081Z'
                fill='#FFFFFF'
                stroke='#FFFFFF'
                strokeWidth='0.4'
              />
            </svg>
          </span>
        </div>
      </div>
      {label && (
        <span className='ml-3 text-sm font-medium text-dark dark:text-white'>
          {label}
        </span>
      )}
    </label>
  )
}

export default Checkbox2