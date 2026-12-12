"use client";

interface TravelersDropdownProps {
  adults: number;
  childrenCount: number;
  childAges: number[];
  infants: number;
  onAdultsChange: (count: number) => void;
  onChildrenChange: (count: number, ages: number[]) => void;
  onInfantsChange: (count: number) => void;
}

const StepperButton = ({
  label,
  onClick,
  disabled,
  children: buttonChildren,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-lg transition-all
        ${
          disabled
            ? "border-gray-200 text-gray-300 cursor-not-allowed"
            : "border-[#0f49bd] text-[#0f49bd] hover:bg-[#0f49bd] hover:text-white cursor-pointer"
        }`}
  >
    {buttonChildren}
  </button>
);

export default function TravelersDropdown({
  adults,
  childrenCount: children,
  childAges,
  infants,
  onAdultsChange,
  onChildrenChange,
  onInfantsChange,
}: TravelersDropdownProps) {
  const handleChildrenChange = (newCount: number) => {
    if (newCount < 0 || newCount > 6) return;

    const newAges = [...childAges];
    if (newCount > childAges.length) {
      while (newAges.length < newCount) {
        newAges.push(5); // Default to age 5
      }
    } else {
      newAges.splice(newCount);
    }
    onChildrenChange(newCount, newAges);
  };

  const handleChildAgeChange = (index: number, age: number) => {
    const newAges = [...childAges];
    newAges[index] = age;
    onChildrenChange(children, newAges);
  };

  return (
    <>
      {/* Adults */}
      <div className="flex items-center justify-between py-3 border-b border-gray-100">
        <div>
          <div className="font-semibold text-[#111318]">Adults</div>
          <div className="text-xs text-gray-400">Age 12+</div>
        </div>
        <div className="flex items-center gap-4">
          <StepperButton
            label="Remove Adults"
            onClick={() => onAdultsChange(adults - 1)}
            disabled={adults <= Math.max(1, infants)}
          >
            −
          </StepperButton>
          <span className="w-6 text-center font-semibold text-[#111318]">
            {adults}
          </span>
          <StepperButton
            label="Add Adults"
            onClick={() => onAdultsChange(adults + 1)}
            disabled={adults >= 9}
          >
            +
          </StepperButton>
        </div>
      </div>

      {/* Children */}
      <div className="flex items-center justify-between py-3 border-b border-gray-100">
        <div>
          <div className="font-semibold text-[#111318]">Children</div>
          <div className="text-xs text-gray-400">Ages 2-11</div>
        </div>
        <div className="flex items-center gap-4">
          <StepperButton
            label="Remove Children"
            onClick={() => handleChildrenChange(children - 1)}
            disabled={children <= 0}
          >
            −
          </StepperButton>
          <span className="w-6 text-center font-semibold text-[#111318]">
            {children}
          </span>
          <StepperButton
            label="Add Children"
            onClick={() => handleChildrenChange(children + 1)}
            disabled={children >= 6}
          >
            +
          </StepperButton>
        </div>
      </div>

      {/* Child Ages */}
      {children > 0 && (
        <div className="py-3 border-b border-gray-100">
          <div className="text-xs text-gray-500 mb-3">
            Child ages at time of travel
          </div>
          <div className="grid grid-cols-3 gap-2">
            {childAges.map((age, index) => (
              <div key={index} className="relative">
                <span className="text-xs text-gray-500">#{index + 1}</span>
                <select
                  aria-label={"Child " + (index + 1) + " age"}
                  value={age}
                  onChange={(e) =>
                    handleChildAgeChange(index, parseInt(e.target.value))
                  }
                  className="w-full pl-8 pr-2 py-2 text-sm rounded-lg border border-gray-200 focus:border-[#0f49bd]/50 focus:ring-1 focus:ring-[#0f49bd]/20 bg-gray-50/50 outline-none appearance-none cursor-pointer"
                >
                  {Array.from({ length: 10 }, (_, i) => i + 2).map((a) => (
                    <option key={a} value={a}>
                      {a} yrs
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Infants */}
      <div className="flex items-center justify-between py-3">
        <div>
          <div className="font-semibold text-[#111318]">Infants</div>
          <div className="text-xs text-gray-400">Under 2 (on lap)</div>
        </div>
        <div className="flex items-center gap-4">
          <StepperButton
            label="Remove Infants"
            onClick={() => onInfantsChange(infants - 1)}
            disabled={infants <= 0}
          >
            −
          </StepperButton>
          <span className="w-6 text-center font-semibold text-[#111318]">
            {infants}
          </span>
          <StepperButton
            label="Add Infants"
            onClick={() => onInfantsChange(infants + 1)}
            disabled={infants >= adults}
          >
            +
          </StepperButton>
        </div>
      </div>
      {infants > 0 && infants >= adults && (
        <div className="text-xs text-amber-600 mt-1">
          Maximum 1 infant per adult
        </div>
      )}
    </>
  );
}
