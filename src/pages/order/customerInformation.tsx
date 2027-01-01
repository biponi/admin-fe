import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Label } from "../../components/ui/label";
import { Input } from "../../components/ui/input";
import { Separator } from "../../components/ui/separator";
import { useLocations } from "../../hooks/useLocations";
import { calculateDeliveryCharge } from "../../utils/deliveryCharge";
import { getCharge } from "../../api/location";
import {
  evaluatePrepaymentRules,
  type PrepaymentEvaluation,
} from "../../api/prepaymentRule";
import type { IOrderProduct } from "./interface.d";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Alert, AlertDescription } from "../../components/ui/alert";
import { isValidBangladeshiMobileNumber } from "../../utils/helperFunction";
import { toast } from "react-hot-toast";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Home,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Search,
  Truck,
  RotateCcw,
  UserCheck,
  Globe,
  Calculator,
  Percent,
  CreditCard,
  Edit3,
  DollarSign,
  Receipt,
  Clock,
  Ban,
} from "lucide-react";
import { ITransection } from "./interface";
import { useCreateOrderLayoutStore } from "./createOrderLayoutStore";
import { useCustomerBlockCheck } from "./hooks/useCustomerBlockCheck";
import { expiryLabel } from "../../components/fraud/fraudTheme";
import { ButtonLoadingText } from "@/components/loaders";
const defaultPersonalInformation = {
  name: "",
  email: "",
  phoneNumber: "",
};

const defaultShippingAddress = {
  division: {} as { id?: string; name?: string },
  district: {} as { id?: string; name?: string },
  address: "",
};
interface Props {
  handleBack: () => void;
  handleCustomerDataChange: (
    information: any,
    transaction: ITransection,
  ) => void;
  initialTransaction?: ITransection | null;
  orderTotal: number;
  orderProducts?: IOrderProduct[];
}
const CustomerInformation: React.FC<Props> = ({
  handleCustomerDataChange,
  handleBack,
  initialTransaction,
  orderTotal,
  orderProducts = [],
}) => {
  const [personalInfomation, setPersonalInformation] = useState(
    defaultPersonalInformation,
  );
  const [shippingAddress, setShippingAddress] = useState(
    defaultShippingAddress,
  );

  const [divisionQuery, setDivisionQuery] = useState("");
  const [districtQuery, setDistrictQuery] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isValidating, setIsValidating] = useState(false);

  // Dynamic locations + charges from the server config (legacy-shaped
  // fallbacks until loaded)
  const {
    divisions: divisionList,
    districts: districtList,
    getChargeByName,
  } = useLocations();

  // Transaction state
  const defaultTransaction = {
    totalPrice: orderTotal,
    paid: 0.0,
    remaining: 0.0,
    discount: 0.0,
    deliveryCharge: 100.0,
  };

  const [transaction, setTransaction] = useState<ITransection>(
    initialTransaction || defaultTransaction,
  );

  // Mobile transaction editing states
  const [isEditingDiscount, setIsEditingDiscount] = useState(false);
  const [isEditingDelivery, setIsEditingDelivery] = useState(false);
  const [isEditingPaid, setIsEditingPaid] = useState(false);
  const [tempDiscount, setTempDiscount] = useState(
    initialTransaction?.discount?.toString() || "0",
  );
  const [tempDeliveryCharge, setTempDeliveryCharge] = useState(
    initialTransaction?.deliveryCharge?.toString() || "100",
  );
  const [tempPaidAmount, setTempPaidAmount] = useState(
    initialTransaction?.paid?.toString() || "0",
  );

  // Prepayment rules suggestion (advisory): evaluated when the address is
  // set. The paid field is NOT prefilled — the admin decides; a warning and a
  // submit-time confirmation modal handle skipped advances.
  const [prepaymentSuggestion, setPrepaymentSuggestion] =
    useState<PrepaymentEvaluation | null>(null);

  // Fraud-group gate: fetches the customer's risk profile whenever a valid
  // phone number is entered and mirrors the active block into the layout
  // store, where the review step and the submit handler read it.
  useCustomerBlockCheck(personalInfomation.phoneNumber);
  const activeManualFraud = useCreateOrderLayoutStore(
    (state) => state.activeManualFraud,
  );

  // Calculate delivery charge based on location — server-configured charge
  // first (admin-managed locations), hardcoded tables as fallback
  const calculateDeliveryChargeForLocation = (
    district: string,
    division: string,
  ): number => {
    const serverCharge = getChargeByName(district, division);
    if (serverCharge !== undefined) return serverCharge;
    return calculateDeliveryCharge(district, division).charge;
  };

  // Update delivery charge when division/district changes — resolved live
  // from the backend (authoritative zone charge), falling back to the cached
  // locations tree / legacy tables when the request fails or doesn't match
  const updateDeliveryCharge = (shippingData: any) => {
    if (shippingData?.district?.name && shippingData?.division?.name) {
      const district = shippingData.district.name;
      const division = shippingData.division.name;

      const applyCharge = (charge: number) => {
        setTransaction((prev) => ({
          ...prev,
          deliveryCharge: charge,
        }));
        setTempDeliveryCharge(charge.toString());
      };

      (async () => {
        const result = await getCharge(district, division);
        if (result.success && result.data?.matched && result.data.charge !== null) {
          applyCharge(result.data.charge);
        } else {
          applyCharge(calculateDeliveryChargeForLocation(district, division));
        }
      })();
    }
  };

  // Evaluate prepayment rules when address + products are known; surface a
  // warning only — the paid field stays untouched. The suggestion is also
  // mirrored into the layout store so the preview step can confirm skipped
  // advances at submit time.
  useEffect(() => {
    const district = shippingAddress?.district?.name;
    const division = shippingAddress?.division?.name;
    if (!district || !division || orderProducts.length === 0) {
      setPrepaymentSuggestion(null);
      useCreateOrderLayoutStore.getState().setPrepaymentSuggestion(null);
      return;
    }

    let cancelled = false;
    (async () => {
      const result = await evaluatePrepaymentRules({
        shipping: { district, division },
        orderItems: orderProducts.map((p) => ({
          productId: p.productId || p.id,
          quantity: p.quantity,
          unitPrice: p.unitPrice,
        })),
        deliveryCharge: null,
        // needed when a rule matches on fraud risk levels
        customerPhone: personalInfomation.phoneNumber,
      });
      if (cancelled) return;
      const suggestion = result.success ? result.data ?? null : null;
      setPrepaymentSuggestion(suggestion);
      useCreateOrderLayoutStore.getState().setPrepaymentSuggestion(suggestion);
    })();
    return () => {
      cancelled = true;
    };
  }, [
    shippingAddress.district,
    shippingAddress.division,
    personalInfomation.phoneNumber,
    orderProducts,
  ]);

  // Mobile transaction editing functions
  const handleDiscountEdit = () => setIsEditingDiscount(true);
  const handleDiscountSave = () => {
    const discount = parseFloat(tempDiscount) || 0;
    setTransaction((prev) => ({ ...prev, discount }));
    setIsEditingDiscount(false);
  };
  const handleDiscountCancel = () => {
    setTempDiscount(transaction.discount.toString());
    setIsEditingDiscount(false);
  };

  const handleDeliveryEdit = () => setIsEditingDelivery(true);
  const handleDeliverySave = () => {
    const deliveryCharge = parseFloat(tempDeliveryCharge) || 0;
    setTransaction((prev) => ({ ...prev, deliveryCharge }));
    setIsEditingDelivery(false);
  };
  const handleDeliveryCancel = () => {
    setTempDeliveryCharge(transaction.deliveryCharge.toString());
    setIsEditingDelivery(false);
  };

  const handlePaidEdit = () => setIsEditingPaid(true);
  const handlePaidSave = () => {
    const paid = parseFloat(tempPaidAmount) || 0;
    setTransaction((prev) => ({ ...prev, paid }));
    setIsEditingPaid(false);
  };
  const handlePaidCancel = () => {
    setTempPaidAmount(transaction.paid.toString());
    setIsEditingPaid(false);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    // Validate name
    if (!personalInfomation.name.trim()) {
      newErrors.name = "Customer name is required";
    } else if (personalInfomation.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    // Validate email if provided
    if (
      personalInfomation.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfomation.email)
    ) {
      newErrors.email = "Please enter a valid email address";
    }

    // Validate phone number
    if (!personalInfomation.phoneNumber.trim()) {
      newErrors.phoneNumber = "Phone number is required";
    } else if (
      !isValidBangladeshiMobileNumber(personalInfomation.phoneNumber)
    ) {
      newErrors.phoneNumber =
        "Please enter a valid Bangladeshi phone number (e.g., 01712345678)";
    }

    // Validate division
    //@ts-ignore
    if (!shippingAddress?.division?.id) {
      newErrors.division = "Please select a division";
    }

    // Validate district
    //@ts-ignore
    if (!shippingAddress?.district?.id) {
      newErrors.district = "Please select a district";
    }

    // Validate address
    if (!shippingAddress.address.trim()) {
      newErrors.address = "Delivery address is required";
    } else if (shippingAddress.address.trim().length < 10) {
      newErrors.address =
        "Please provide a detailed address (at least 10 characters)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    setIsValidating(true);

    if (!validateForm()) {
      toast.error("Please fix the errors before proceeding");
      setIsValidating(false);
      return;
    }

    try {
      // Update transaction remaining amount before submitting
      const finalTransaction = {
        ...transaction,
        remaining:
          transaction.totalPrice +
          transaction.deliveryCharge -
          transaction.discount -
          transaction.paid,
      };

      handleCustomerDataChange(
        {
          customer: personalInfomation,
          shipping: shippingAddress,
        },
        finalTransaction,
      );
      toast.success("Customer information saved! Proceeding to review... 🚀");
    } catch (error) {
      toast.error("Failed to save customer information");
    } finally {
      setIsValidating(false);
    }
  };

  const handlePersonalInfomationChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setPersonalInformation({
      ...personalInfomation,
      [name]: value,
    });

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  // Handle phone input change - only allow numbers and + symbol
  const handlePhoneInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const cleanedValue = e.target.value.replace(/[^0-9+]/g, '');
    setPersonalInformation({
      ...personalInfomation,
      phoneNumber: cleanedValue,
    });

    // Clear error when user starts typing
    if (errors.phoneNumber) {
      setErrors({ ...errors, phoneNumber: "" });
    }
  };

  // Handle paste event - clean non-numeric characters
  const handlePhonePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const cleanedNumber = pastedData.replace(/\D/g, ''); // Remove all non-numeric chars

    if (cleanedNumber) {
      setPersonalInformation({
        ...personalInfomation,
        phoneNumber: cleanedNumber,
      });
    }
  };

  // Handle blur event - auto-add +880 country code if missing
  const handlePhoneBlur = (
    e: React.FocusEvent<HTMLInputElement>,
  ) => {
    const currentPhone = e.target.value;

    // Check if it's a valid 11-digit number starting with 01 (no country code)
    const elevenDigitPattern = /^01[1-9]\d{8}$/;

    if (elevenDigitPattern.test(currentPhone)) {
      // Add +880 country code
      setPersonalInformation({
        ...personalInfomation,
        phoneNumber: `+880${currentPhone}`,
      });
    }
  };

  const handleShippingDivChange = (id: string, name: string) => {
    if (name === "division") {
      const filteredDivision = divisionList.filter(
        (division) => division?.id === id,
      );
      if (filteredDivision.length > 0) {
        setShippingAddress({
          ...shippingAddress,
          division: filteredDivision[0],
          district: {}, // Reset district when division changes
        });
        setDistrictQuery(""); // Clear district search
        // Clear division error
        if (errors.division) {
          setErrors({ ...errors, division: "" });
        }
      }
    } else {
      const filteredDistrict = districtList.filter((Area) => Area?.id === id);
      if (filteredDistrict.length > 0) {
        const newShippingData = {
          ...shippingAddress,
          district: filteredDistrict[0],
        };
        setShippingAddress(newShippingData);

        // Update delivery charge when district is selected
        updateDeliveryCharge(newShippingData);

        // Clear district error
        if (errors.district) {
          setErrors({ ...errors, district: "" });
        }
      }
    }
  };

  const handleAddressChange = (value: string) => {
    setShippingAddress({
      ...shippingAddress,
      address: value,
    });

    // Clear address error when user starts typing
    if (errors.address) {
      setErrors({ ...errors, address: "" });
    }
  };

  const renderCustomerPersonalInformation = () => {
    return (
      <Card className='border  shadow-sm'>
        <CardHeader className='bg-gradient-to-r from-blue-50 to-purple-50 border-b p-3 rounded-xl mx-2 mt-2 shadow'>
          <CardTitle className='flex items-center gap-2 text-base text-foreground'>
            <User className='w-5 h-5 text-blue-600' />
            Customer Information
          </CardTitle>
          <CardDescription className='text-xs text-muted-foreground'>
            Enter customer details for order processing
          </CardDescription>
        </CardHeader>
        <CardContent className='p-3 space-y-4'>
          {/* Customer Name */}
          <div className='space-y-1.5'>
            <Label
              htmlFor='name'
              className='flex items-center gap-1.5 font-medium text-sm'>
              <UserCheck className='w-3.5 h-3.5 text-blue-600' />
              Customer Name *
            </Label>
            <div className='relative'>
              <User className='absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
              <Input
                type='text'
                id='name'
                name='name'
                placeholder='Enter customer full name'
                value={personalInfomation.name}
                onChange={handlePersonalInfomationChange}
                className={`pl-9 h-9 text-sm ${
                  errors.name
                    ? "border-red-500 focus:border-red-500"
                    : "border-border focus:border-blue-500"
                }`}
              />
              {personalInfomation.name && !errors.name && (
                <CheckCircle2 className='absolute right-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-500' />
              )}
            </div>
            {errors.name && (
              <Alert className='border-red-200 bg-red-50 py-1.5 px-2.5'>
                <AlertCircle className='w-3.5 h-3.5 text-red-500' />
                <AlertDescription className='text-red-700 text-xs'>
                  {errors.name}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Email */}
          <div className='space-y-1.5'>
            <Label
              htmlFor='email'
              className='flex items-center gap-1.5 font-medium text-sm'>
              <Mail className='w-3.5 h-3.5 text-blue-600' />
              Email Address
              <Badge variant='outline' className='text-xs px-1.5 py-0'>
                Optional
              </Badge>
            </Label>
            <div className='relative'>
              <Mail className='absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
              <Input
                type='email'
                id='email'
                name='email'
                placeholder='customer@example.com'
                value={personalInfomation.email}
                onChange={handlePersonalInfomationChange}
                className={`pl-9 h-9 text-sm ${
                  errors.email
                    ? "border-red-500 focus:border-red-500"
                    : "border-border focus:border-blue-500"
                }`}
              />
              {personalInfomation.email && !errors.email && (
                <CheckCircle2 className='absolute right-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-500' />
              )}
            </div>
            {errors.email && (
              <Alert className='border-red-200 bg-red-50 py-1.5 px-2.5'>
                <AlertCircle className='w-3.5 h-3.5 text-red-500' />
                <AlertDescription className='text-red-700 text-xs'>
                  {errors.email}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Phone Number */}
          <div className='space-y-1.5'>
            <Label
              htmlFor='phone-number'
              className='flex items-center gap-1.5 font-medium text-sm'>
              <Phone className='w-3.5 h-3.5 text-blue-600' />
              Phone Number *
            </Label>
            <div className='relative'>
              <Phone className='absolute left-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
              <Input
                type='text'
                inputMode='numeric'
                pattern='[0-9+]*'
                id='phone-number'
                name='phoneNumber'
                placeholder='01712345678'
                value={personalInfomation.phoneNumber}
                onChange={handlePhoneInputChange}
                onPaste={handlePhonePaste}
                onBlur={handlePhoneBlur}
                className={`pl-9 h-9 text-sm ${
                  errors.phoneNumber
                    ? "border-red-500 focus:border-red-500"
                    : "border-border focus:border-blue-500"
                }`}
              />
              {personalInfomation.phoneNumber &&
                !errors.phoneNumber &&
                isValidBangladeshiMobileNumber(
                  personalInfomation.phoneNumber,
                ) && (
                  <CheckCircle2 className='absolute right-2.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-green-500' />
                )}
            </div>
            {errors.phoneNumber && (
              <Alert className='border-red-200 bg-red-50 py-1.5 px-2.5'>
                <AlertCircle className='w-3.5 h-3.5 text-red-500' />
                <AlertDescription className='text-red-700 text-xs'>
                  {errors.phoneNumber}
                </AlertDescription>
              </Alert>
            )}
            {activeManualFraud && (
              <Alert className='border-rose-200 bg-rose-50 py-1.5 px-2.5'>
                <Ban className='w-3.5 h-3.5 text-rose-600' />
                <AlertDescription className='text-rose-800 text-xs'>
                  Customer is blocked from ordering (
                  {expiryLabel(activeManualFraud.expiresAt)})
                  {activeManualFraud.reason
                    ? ` — ${activeManualFraud.reason}`
                    : ""}
                  . Remove the block from the fraud page to create orders.
                </AlertDescription>
              </Alert>
            )}
            {!errors.phoneNumber && (
              <p className='text-xs text-muted-foreground flex items-center gap-1'>
                <Globe className='w-3 h-3' />
                BD mobile format (11 digits, starts with 01)
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };
  const renderCustomerShippingInformation = () => {
    //@ts-ignore
    const selectedDivision = shippingAddress?.division?.id || "";
    //@ts-ignore
    const selectedDistrict = shippingAddress?.district?.id || "";

    return (
      <Card className=' shadow-sm rounded-xl'>
        <CardHeader className='bg-gradient-to-r from-green-50 to-blue-50 border-b p-3 rounded-xl mx-2 mt-2 shadow'>
          <CardTitle className='flex items-center gap-2 text-base text-foreground'>
            <Truck className='w-5 h-5 text-green-600' />
            Shipping Information
          </CardTitle>
          <CardDescription className='text-xs text-muted-foreground'>
            Select delivery location and address details
          </CardDescription>
        </CardHeader>
        <CardContent className='p-3 space-y-4'>
          {/* District Selection */}
          <div className='space-y-2'>
            <Label
              htmlFor='division'
              className='flex items-center gap-2 font-medium'>
              <MapPin className='w-4 h-4 text-green-600' />
              District *
            </Label>
            <Select
              value={selectedDivision ? `${selectedDivision}` : ""}
              onValueChange={(value: string) => {
                handleShippingDivChange(value, "division");
              }}>
              <SelectTrigger
                className={`h-12 ${
                  errors.division ? "border-red-500" : "border-border"
                }`}>
                <SelectValue
                  className='text-sidebar'
                  placeholder='Select District'
                />
              </SelectTrigger>
              <SelectContent className='max-h-64'>
                <div className='p-2'>
                  <div className='relative'>
                    <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                    <Input
                      type='text'
                      className='pl-8'
                      placeholder='Search division...'
                      value={divisionQuery}
                      onChange={(e) => setDivisionQuery(e.target.value)}
                    />
                  </div>
                </div>
                {divisionList.filter(
                  (division) =>
                    division.name
                      .toLowerCase()
                      .includes(divisionQuery.toLowerCase()) ||
                    division.bn_name.includes(divisionQuery),
                ).map((division, index: number) => (
                  <SelectItem
                    key={index}
                    value={division?.id}
                    className='hover:bg-blue-50'>
                    <div className='flex items-center justify-between w-full'>
                      <span>{`${division?.name}`}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.division && (
              <Alert className='border-red-200 bg-red-50'>
                <AlertCircle className='w-4 h-4 text-red-500' />
                <AlertDescription className='text-red-700 text-sm'>
                  {errors.division}
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Area Selection */}
          {
            //@ts-ignore
            !!shippingAddress?.division?.id && (
              <div className='space-y-2'>
                <Label
                  htmlFor='district'
                  className='flex items-center gap-2 font-medium'>
                  <Home className='w-4 h-4 text-green-600' />
                  Area *
                </Label>
                <Select
                  value={selectedDistrict ? `${selectedDistrict}` : ""}
                  onValueChange={(value: string) => {
                    handleShippingDivChange(value, "district");
                  }}>
                  <SelectTrigger
                    className={`h-12 ${
                      errors.district ? "border-red-500" : "border-border"
                    }`}>
                    <SelectValue placeholder='Select Area' />
                  </SelectTrigger>
                  <SelectContent className='max-h-64'>
                    <div className='p-2'>
                      <div className='relative'>
                        <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                        <Input
                          type='text'
                          className='pl-8'
                          placeholder='Search district...'
                          value={districtQuery}
                          onChange={(e) => setDistrictQuery(e.target.value)}
                        />
                      </div>
                    </div>
                    {districtList.filter(
                      (district) =>
                        !!shippingAddress.division &&
                        //@ts-ignore
                        shippingAddress?.division.id === district.division_id &&
                        (district.name
                          .toLowerCase()
                          .includes(districtQuery.toLowerCase()) ||
                          district.bn_name.includes(districtQuery)),
                    ).map((district, index: number) => (
                      <SelectItem
                        key={index}
                        value={district?.id}
                        className='hover:bg-green-50'>
                        <div className='flex items-center justify-between w-full'>
                          <span>{`${district?.name}`}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.district && (
                  <Alert className='border-red-200 bg-red-50'>
                    <AlertCircle className='w-4 h-4 text-red-500' />
                    <AlertDescription className='text-red-700 text-sm'>
                      {errors.district}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )
          }

          {/* Full Address */}
          <div className='space-y-2'>
            <Label
              htmlFor='address'
              className='flex items-center gap-2 font-medium'>
              <MapPin className='w-4 h-4 text-green-600' />
              Full Delivery Address *
            </Label>
            <Textarea
              id='address'
              name='address'
              placeholder='Enter detailed address including house number, road, area, landmarks, etc.'
              value={shippingAddress.address}
              onChange={(e) => handleAddressChange(e.target.value)}
              className={`min-h-24 resize-none ${
                errors.address
                  ? "border-red-500 focus:border-red-500"
                  : "border-border focus:border-green-500"
              }`}
              rows={3}
            />
            <div className='flex items-center justify-between'>
              {errors.address ? (
                <Alert className='border-red-200 bg-red-50 flex-1'>
                  <AlertCircle className='w-4 h-4 text-red-500' />
                  <AlertDescription className='text-red-700 text-sm'>
                    {errors.address}
                  </AlertDescription>
                </Alert>
              ) : (
                <p className='text-xs text-muted-foreground'>
                  Be specific to ensure successful delivery
                </p>
              )}
              <span className='text-xs text-muted-foreground ml-2'>
                {shippingAddress.address.length}/500
              </span>
            </div>
          </div>

          {/* Location Summary */}
          {
            //@ts-ignore
            selectedDivision && selectedDistrict && (
              <div className='mt-4 p-4 bg-green-50 rounded-lg border border-green-200'>
                <h4 className='font-medium text-green-800 mb-2 flex items-center gap-2'>
                  <CheckCircle2 className='w-4 h-4' />
                  Selected Delivery Location
                </h4>
                <div className='text-sm text-green-700'>
                  <p>
                    <strong>District:</strong>{" "}
                    {
                      //@ts-ignore
                      shippingAddress.division.name
                    }{" "}
                  </p>
                  <p>
                    <strong>Area:</strong>{" "}
                    {
                      //@ts-ignore
                      shippingAddress.district.name
                    }{" "}
                  </p>
                </div>
              </div>
            )
          }
        </CardContent>
      </Card>
    );
  };

  const renderTransactionControls = () => {
    const isDisabled = transaction.totalPrice < 1;
    const grandTotal =
      transaction.totalPrice +
      transaction.deliveryCharge -
      transaction.discount;

    return (
      <Card className='border-2 border-blue-200 shadow-sm'>
        <CardHeader className='bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg m-2'>
          <CardTitle className='flex items-center gap-2 text-white'>
            <Calculator className='w-5 h-5' />
            Transaction Details
          </CardTitle>
        </CardHeader>
        <CardContent className='p-6'>
          {/* Desktop View - Full Input Fields */}
          <div className='hidden md:block'>
            <div className='space-y-5'>
              {/* Summary Header */}
              <div className='flex items-center gap-3 pb-3 border-b border-border'>
                <div className='w-8 h-8 bg-muted rounded-full flex items-center justify-center'>
                  <Calculator className='w-4 h-4 text-muted-foreground' />
                </div>
                <h3 className='font-semibold text-foreground'>Order Summary</h3>
              </div>

              {/* Subtotal */}
              <div className='flex items-center justify-between p-4 bg-muted rounded-xl border border-border'>
                <span className='font-medium text-foreground'>Subtotal</span>
                <span className='text-lg font-bold text-foreground'>
                  ৳{transaction.totalPrice.toFixed(2)}
                </span>
              </div>

              {/* Discount */}
              <div className='space-y-3'>
                <Label className='flex items-center gap-2 text-sm font-medium text-foreground'>
                  <div className='w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center'>
                    <Percent className='w-3 h-3 text-amber-600' />
                  </div>
                  Discount Amount
                </Label>
                <div className='relative'>
                  <DollarSign className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                  <Input
                    type='number'
                    max={transaction.totalPrice}
                    disabled={isDisabled}
                    value={
                      transaction.discount === 0 ? "" : transaction.discount
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      const discount =
                        value === "" ? 0 : Math.max(0, Number(value));

                      setTransaction({
                        ...transaction,
                        discount,
                      });
                    }}
                    className='pl-10 bg-background border-border focus:border-amber-400 focus:ring-amber-100'
                    placeholder='0.00'
                  />
                </div>
              </div>

              {/* Delivery Charge */}
              <div className='space-y-3'>
                <Label className='flex items-center gap-2 text-sm font-medium text-foreground'>
                  <div className='w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center'>
                    <Truck className='w-3 h-3 text-blue-600' />
                  </div>
                  Delivery Charge
                </Label>
                <div className='relative'>
                  <DollarSign className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                  <Input
                    type='number'
                    disabled={isDisabled}
                    value={
                      transaction.deliveryCharge === 0
                        ? ""
                        : transaction.deliveryCharge
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      const deliveryCharge =
                        value === "" ? 0 : Math.max(0, Number(value));

                      setTransaction({
                        ...transaction,
                        deliveryCharge,
                      });
                    }}
                    className='pl-10 bg-background border-border focus:border-blue-400 focus:ring-blue-100'
                    placeholder='0.00'
                  />
                </div>
              </div>

              {/* Paid Amount */}
              <div className='space-y-3'>
                <Label className='flex items-center gap-2 text-sm font-medium text-foreground'>
                  <div className='w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center'>
                    <CreditCard className='w-3 h-3 text-emerald-600' />
                  </div>
                  Paid Amount
                </Label>
                {prepaymentSuggestion?.required &&
                  prepaymentSuggestion.appliedRule && (
                    <p className='text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-2 py-1'>
                      Prepayment rule “{prepaymentSuggestion.appliedRule.name}” requires an
                      advance of ৳{prepaymentSuggestion.amount}
                      {(transaction.paid ?? 0) < prepaymentSuggestion.amount && (
                        <>
                          {" "}
                          — creating the order without it will ask for
                          confirmation.
                        </>
                      )}
                    </p>
                  )}
                <div className='relative'>
                  <DollarSign className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                  <Input
                    type='number'
                    max={transaction.totalPrice + transaction.deliveryCharge}
                    disabled={isDisabled}
                    value={transaction.paid === 0 ? "" : transaction.paid}
                    onChange={(e) => {
                      const value = e.target.value;
                      const paid =
                        value === "" ? 0 : Math.max(0, Number(value));

                      setTransaction({
                        ...transaction,
                        paid,
                      });
                    }}
                    className='pl-10 bg-background border-border focus:border-emerald-400 focus:ring-emerald-100'
                    placeholder='0.00'
                  />
                </div>
              </div>

              <Separator className='my-5 border-border' />

              {/* Summary Cards */}
              <div className='space-y-3'>
                <div className='flex items-center justify-between p-4 bg-muted rounded-xl border border-border shadow-sm'>
                  <div className='flex items-center gap-2'>
                    <div className='w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center'>
                      <Receipt className='w-3 h-3 text-blue-600' />
                    </div>
                    <span className='font-semibold text-foreground'>
                      Grand Total
                    </span>
                  </div>
                  <span className='text-xl font-bold text-foreground'>
                    ৳{grandTotal.toFixed(2)}
                  </span>
                </div>

                <div
                  className={`flex items-center justify-between p-4 rounded-xl border shadow-sm ${
                    grandTotal - transaction.paid > 0
                      ? "bg-gradient-to-r from-rose-50 via-orange-50 to-rose-50 border-rose-200"
                      : "bg-gradient-to-r from-emerald-50 via-green-50 to-emerald-50 border-emerald-200"
                  }`}>
                  <div className='flex items-center gap-2'>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center ${
                        grandTotal - transaction.paid > 0
                          ? "bg-orange-100"
                          : "bg-emerald-100"
                      }`}>
                      {grandTotal - transaction.paid > 0 ? (
                        <AlertCircle className='w-3 h-3 text-orange-600' />
                      ) : (
                        <CheckCircle2 className='w-3 h-3 text-emerald-600' />
                      )}
                    </div>
                    <span className='font-semibold text-foreground'>
                      {grandTotal - transaction.paid > 0
                        ? "Due Amount"
                        : "Fully Paid"}
                    </span>
                  </div>
                  <span
                    className={`text-xl font-bold ${
                      grandTotal - transaction.paid > 0
                        ? "text-orange-700"
                        : "text-emerald-700"
                    }`}>
                    ৳{(grandTotal - transaction.paid).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Payment Status Indicator */}
              {transaction.totalPrice > 0 && (
                <div
                  className={`p-3 rounded-lg border-l-4 ${
                    grandTotal - transaction.paid === 0
                      ? "bg-emerald-50 border-l-emerald-500 border border-emerald-200"
                      : transaction.paid > 0
                        ? "bg-amber-50 border-l-amber-500 border border-amber-200"
                        : "bg-muted border-l-slate-400 border border-border"
                  }`}>
                  <div className='flex items-center gap-2'>
                    {grandTotal - transaction.paid === 0 ? (
                      <>
                        <CheckCircle2 className='w-4 h-4 text-emerald-600' />
                        <span className='text-sm font-medium text-emerald-800'>
                          Payment Complete
                        </span>
                      </>
                    ) : transaction.paid > 0 ? (
                      <>
                        <AlertCircle className='w-4 h-4 text-amber-600' />
                        <span className='text-sm font-medium text-amber-800'>
                          Partial Payment
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock className='w-4 h-4 text-muted-foreground' />
                        <span className='text-sm font-medium text-muted-foreground'>
                          Pending Payment
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile View - Inline Editing */}
          <div className='block md:hidden'>
            <div className='space-y-4'>
              {/* Order Summary */}
              <div className='grid grid-cols-2 gap-4 p-4 bg-background rounded-lg border'>
                <div className='text-center'>
                  <div className='text-lg font-bold text-blue-600'>
                    {transaction.totalPrice.toFixed(2)}
                  </div>
                  <div className='text-xs text-muted-foreground'>Subtotal (৳)</div>
                </div>
                <div className='text-center'>
                  <div className='text-lg font-bold text-green-600'>
                    {grandTotal.toFixed(2)}
                  </div>
                  <div className='text-xs text-muted-foreground'>Final Total (৳)</div>
                </div>
              </div>

              {/* Mobile Transaction Controls */}
              <div className='space-y-3 p-3 bg-muted rounded-lg border'>
                {/* Discount Row */}
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Percent className='h-4 w-4 text-orange-600' />
                    <span className='text-sm font-medium text-foreground'>
                      Discount
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    {isEditingDiscount ? (
                      <div className='flex items-center gap-2'>
                        <Input
                          type='number'
                          value={tempDiscount}
                          onChange={(e) => setTempDiscount(e.target.value)}
                          className='w-16 h-7 text-sm'
                          placeholder='0'
                        />
                        <Button
                          size='sm'
                          onClick={handleDiscountSave}
                          className='h-7 px-2 text-xs bg-green-600 hover:bg-green-700'>
                          ✓
                        </Button>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={handleDiscountCancel}
                          className='h-7 px-2 text-xs'>
                          ✕
                        </Button>
                      </div>
                    ) : (
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-semibold text-orange-700'>
                          ৳{transaction.discount.toFixed(2)}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={handleDiscountEdit}
                          className='h-6 w-6 p-0 rounded-full hover:bg-orange-100'>
                          <Edit3 className='h-3 w-3 text-orange-600' />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Charge Row */}
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <Truck className='h-4 w-4 text-blue-600' />
                    <span className='text-sm font-medium text-foreground'>
                      Delivery
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    {isEditingDelivery ? (
                      <div className='flex items-center gap-2'>
                        <Input
                          type='number'
                          value={tempDeliveryCharge}
                          onChange={(e) =>
                            setTempDeliveryCharge(e.target.value)
                          }
                          className='w-16 h-7 text-sm'
                          placeholder='100'
                        />
                        <Button
                          size='sm'
                          onClick={handleDeliverySave}
                          className='h-7 px-2 text-xs bg-green-600 hover:bg-green-700'>
                          ✓
                        </Button>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={handleDeliveryCancel}
                          className='h-7 px-2 text-xs'>
                          ✕
                        </Button>
                      </div>
                    ) : (
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-semibold text-blue-700'>
                          ৳{transaction.deliveryCharge.toFixed(2)}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={handleDeliveryEdit}
                          className='h-6 w-6 p-0 rounded-full hover:bg-blue-100'>
                          <Edit3 className='h-3 w-3 text-blue-600' />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Paid Amount Row */}
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <CreditCard className='h-4 w-4 text-green-600' />
                    <span className='text-sm font-medium text-foreground'>
                      Paid Amount
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    {isEditingPaid ? (
                      <div className='flex items-center gap-2'>
                        <Input
                          type='number'
                          value={tempPaidAmount}
                          onChange={(e) => setTempPaidAmount(e.target.value)}
                          className='w-16 h-7 text-sm'
                          placeholder='0'
                        />
                        <Button
                          size='sm'
                          onClick={handlePaidSave}
                          className='h-7 px-2 text-xs bg-green-600 hover:bg-green-700'>
                          ✓
                        </Button>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={handlePaidCancel}
                          className='h-7 px-2 text-xs'>
                          ✕
                        </Button>
                      </div>
                    ) : (
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-semibold text-green-700'>
                          ৳{transaction.paid.toFixed(2)}
                        </span>
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={handlePaidEdit}
                          className='h-6 w-6 p-0 rounded-full hover:bg-green-100'>
                          <Edit3 className='h-3 w-3 text-green-600' />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Remaining Balance */}
                <div
                  className={`flex items-center justify-between pt-2 px-2 py-1 rounded border-t border-border ${
                    grandTotal - transaction.paid > 0
                      ? "bg-red-50 border border-red-200"
                      : "bg-green-50 border border-green-200"
                  }`}>
                  <span
                    className={`text-sm font-bold ${
                      grandTotal - transaction.paid > 0
                        ? "text-red-700"
                        : "text-green-700"
                    }`}>
                    Remaining Balance
                  </span>
                  <span
                    className={`text-lg font-bold ${
                      grandTotal - transaction.paid > 0
                        ? "text-red-700"
                        : "text-green-700"
                    }`}>
                    ৳{(grandTotal - transaction.paid).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className='space-y-3'>
      {/* Form Progress Indicator */}
      <div className='bg-background rounded-lg p-3 border border-border hidden md:block'>
        <div className='flex items-center gap-3'>
          <div className='w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center'>
            <User className='w-5 h-5 text-blue-600' />
          </div>
          <div>
            <h2 className='text-xl font-bold text-foreground'>
              Customer Details
            </h2>
            <p className='text-xs text-muted-foreground'>
              Complete customer and shipping information
            </p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-3'>
        <div>{renderCustomerPersonalInformation()}</div>
        <div>{renderCustomerShippingInformation()}</div>
      </div>

      {/* Transaction Controls */}
      {renderTransactionControls()}

      {/* Action Buttons */}
      <Card className='border border-border shadow-sm'>
        <CardFooter className='bg-muted border-t p-3 rounded-lg'>
          <div className='flex flex-col sm:flex-row gap-2 w-full'>
            <Button
              variant='outline'
              onClick={() => {
                setPersonalInformation(defaultPersonalInformation);
                setShippingAddress(defaultShippingAddress);
                setErrors({});
                setDivisionQuery("");
                setDistrictQuery("");
                toast.success("Form reset successfully");
              }}
              className='flex items-center gap-1.5 border-border hover:bg-muted h-9 text-sm'
              disabled={isValidating}>
              <RotateCcw className='w-3.5 h-3.5' />
              Reset Form
            </Button>

            <Button
              variant='outline'
              onClick={() => {
                handleBack();
              }}
              className='flex items-center gap-1.5 border-border hover:bg-muted h-9 text-sm'
              disabled={isValidating}>
              <ArrowLeft className='w-3.5 h-3.5' />
              Back to Products
            </Button>

            <Button
              onClick={() => handleSubmit()}
              disabled={isValidating}
              className='flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white flex-1 sm:flex-none sm:ml-auto h-9 text-sm'>
              {isValidating ? (
                <ButtonLoadingText text='Validating…' />
              ) : (
                <>
                  <ArrowRight className='w-4 h-4' />
                  Continue to Review
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default CustomerInformation;
