<!DOCTYPE html>
<html>
<head>
    <title>College Data</title>
</head>
<body>

    <h1>College and Course Information</h1>

    {{-- Form to insert new data --}}
    {{-- This form logic is not fully specified in the prompt, so a placeholder is used. --}}
    <form action="{{ url('/colleges') }}" method="POST">
        @csrf
        <label>College Name:</label>
        <input type="text" name="collegeName" required>
        <label>Course:</label>
        <input type="text" name="course" required>
        <button type="submit">Add College</button>
    </form>

    <hr>

    {{-- Table to display data --}}
    <table border="1">
        <thead>
            <tr>
                <th>ID</th>
                <th>Course</th>
                <th>College Name</th>
            </tr>
        </thead>
        <tbody>
            @foreach($colleges as $college)
            <tr>
                <td>{{ $college->id }}</td>
                <td>{{ $college->course }}</td>
                <td>{{ $college->collegeName }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

</body>
</html>