<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Electricity Bill Computation</title>
</head>
<body>
<script>
    const customerName = '{{ $fullname }}';
    const totalBills= '{{ $total_bill }}';
    const customerType = '{{ $customer_type }}';
    const consumption = '{{ $consumption }}';

    const totalBill = totalBills;

    let alertMessage = `${customerName}\n\nTotal Consumption: ${consumption}kwh\n\nTotal bill: ₱${totalBill}`;

    if (customerType === 'Lifeline') {
    alertMessage += `\n\n Low Income Household `;
    }else if (customerType === 'Regular') {
    alertMessage += `\n\n Regular Customer`;
    } else if (customerType === 'Commercial') {
    alertMessage += `\n\n Commercial Customer`;
    }

    alert(alertMessage);
</script>

</body>
</html>
