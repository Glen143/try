<!-- resources/views/items.blade.php -->

<style>
   
</style>
<div class="form">
 <table border="2">
        <thead>
            <tr>
                <th>id_category</th>
                <th>name</th>
                <th>Description</th>
            </tr>
        </thead>
        <tbody>
            @foreach($items as $item)
            <tr>
                <td>{{ $item->id_category }}</td>
                <td>{{ $item->name }}</td>
                <td>{{ $item->description }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</div>


