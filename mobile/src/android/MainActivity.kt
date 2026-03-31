package com.schedulerx.mobile

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import com.google.android.gms.location.LocationServices

class MainActivity : AppCompatActivity() {
    
    companion object {
        private const val TAG = "MainActivity"
        private const val LOCATION_PERMISSION_REQUEST_CODE = 1001
    }
    
    private lateinit var databaseHelper: DatabaseHelper
    private lateinit var geofenceHelper: GeofenceHelper
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main) // You would need to create this layout
        
        databaseHelper = DatabaseHelper(this)
        geofenceHelper = GeofenceHelper(this)
        
        // Initialize UI components
        val addSampleTaskButton = findViewById<Button>(R.id.add_sample_task)
        val requestPermissionsButton = findViewById<Button>(R.id.request_permissions)
        
        addSampleTaskButton.setOnClickListener {
            addSampleTasks()
        }
        
        requestPermissionsButton.setOnClickListener {
            requestLocationPermissions()
        }
        
        // Check if we have location permissions
        if (hasLocationPermissions()) {
            // Add geofences from database
            geofenceHelper.addGeofencesFromDatabase()
        }
    }
    
    private fun addSampleTasks() {
        // Add a sample time task
        val timeTaskId = databaseHelper.addTimeTask(
            appPath = "com.android.chrome",
            launchTime = "09:00",
            closeTime = "17:00",
            recurrence = "daily"
        )
        
        // Add a sample location task
        val locationTaskId = databaseHelper.addLocationTask(
            name = "Office",
            latitude = 37.7749,
            longitude = -122.4194,
            radius = 100,
            message = "You have arrived at the office. Don't forget your meeting at 10 AM!"
        )
        
        Toast.makeText(
            this,
            "Added sample tasks: Time task ID $timeTaskId, Location task ID $locationTaskId",
            Toast.LENGTH_LONG
        ).show()
        
        // Add the location task as a geofence
        if (hasLocationPermissions()) {
            geofenceHelper.addGeofence(
                geofenceId = locationTaskId.toString(),
                latitude = 37.7749,
                longitude = -122.4194,
                radius = 100f
            )
        }
    }
    
    private fun requestLocationPermissions() {
        if (!hasLocationPermissions()) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_BACKGROUND_LOCATION
                ),
                LOCATION_PERMISSION_REQUEST_CODE
            )
        } else {
            Toast.makeText(this, "Location permissions already granted", Toast.LENGTH_SHORT).show()
            geofenceHelper.addGeofencesFromDatabase()
        }
    }
    
    private fun hasLocationPermissions(): Boolean {
        return ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED &&
        ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_BACKGROUND_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
    }
    
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        
        if (requestCode == LOCATION_PERMISSION_REQUEST_CODE) {
            if (grantResults.isNotEmpty() && 
                grantResults[0] == PackageManager.PERMISSION_GRANTED &&
                grantResults[1] == PackageManager.PERMISSION_GRANTED) {
                
                Toast.makeText(this, "Location permissions granted", Toast.LENGTH_SHORT).show()
                // Now we can add geofences
                geofenceHelper.addGeofencesFromDatabase()
            } else {
                Toast.makeText(this, "Location permissions denied", Toast.LENGTH_SHORT).show()
            }
        }
    }
}