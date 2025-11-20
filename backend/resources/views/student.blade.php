
<!DOCTYPE html>
<html >
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Add Student</title>
    <link href="" rel="stylesheet">
</head>
<body>
    <div class="container mt-5">
        <h2>Add New Student</h2>

        {{--Display success message--}}
        @if(session('success'))
        <div class ="alert alert-success">
            {{session('success')}}
   </div>
   @endif 

   @if ($errors->any())
   div class="alert alert-danger">
    <ul>
        @foreach ($errors->all() as $error)
        <li>{{ $error }}</li>
        @endforeach
    </ul>
   </div>
   @endif

   <form action = "{{ route('student.save') }}" method="POST">
    @csrf
    <div class="mb-3">
        <label class="form-label">FullName</label>
        <input type="text" name="name" class="form-control" placeholder="Enter staff name" required>
    </div>
    <div class="mb-3">
        <label class="form-label">Email address</label>
        <input type="email" name="email" class="form-control" placeholder="Enter staff email" required>
    <div>
    <button type="submit" class="btn btn-primary">Save Student</button>
</form>
</div>
</body>
</html>


